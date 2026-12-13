// src/lib/calculators/protectedBenefits.ts
//
// Protected Benefits Calculator — estimates how much of a bank balance
// is automatically protected from a private creditor's garnishment
// order under 31 CFR Part 212 (Treasury rule on accounts that receive
// federal benefits by direct deposit).
//
// Rule implemented (31 CFR 212.3, "protected amount"): the lesser of
//   (a) the sum of federal benefit payments direct-deposited during the
//       two-month lookback period, or
//   (b) the account balance when the bank reviews the account.
// Benefit agencies under the rule: SSA (Social Security and SSI), VA,
// OPM (federal civil service retirement) and RRB (railroad retirement).
// Pure functions, no I/O. Educational estimate only.

import { round2 } from "@/lib/calculators/seniorMath";

export type BenefitKey = "socialSecurity" | "ssi" | "va" | "federalRetirement" | "railroad";

export const BENEFIT_FIELDS: { key: BenefitKey; label: string; help: string }[] = [
  { key: "socialSecurity", label: "Social Security (monthly)", help: "Retirement, survivor or disability benefits from SSA." },
  { key: "ssi", label: "SSI (monthly)", help: "Supplemental Security Income, also paid by SSA." },
  { key: "va", label: "VA benefits (monthly)", help: "VA disability compensation or pension." },
  { key: "federalRetirement", label: "Federal civil service retirement (monthly)", help: "Paid through OPM." },
  { key: "railroad", label: "Railroad Retirement (monthly)", help: "Paid by the Railroad Retirement Board." },
];

export type DebtType = "private" | "federal" | "childSupport";

export const DEBT_TYPE_OPTIONS: { value: DebtType; label: string }[] = [
  { value: "private", label: "Credit card, medical bill, personal loan or other private debt" },
  { value: "federal", label: "A debt owed to the federal government (like IRS taxes or federal student loans)" },
  { value: "childSupport", label: "Child support" },
];

export interface ProtectedBenefitsInputs {
  /** Current balance of the account. */
  balance: number;
  /** Monthly amount of each federal benefit. */
  benefits: Record<BenefitKey, number>;
  /** How many monthly payments posted in the last two months (1–3). */
  depositsInLookback: number;
  /** Benefits arrive by direct deposit (not a paper check or cash). */
  directDeposit: boolean;
  debtType: DebtType;
}

export type ProtectedStatus = "fully-protected" | "partly-protected" | "not-automatic";

export interface ProtectedBenefitsResult {
  ok: true;
  status: ProtectedStatus;
  statusLabel: string;
  statusNote: string;
  balance: number;
  monthlyBenefits: number;
  lookbackDeposits: number;
  protectedAmount: number;
  atRiskAmount: number;
  notes: string[];
}

export type ProtectedBenefitsOutput = ProtectedBenefitsResult | { ok: false; reason: string };

export function emptyBenefits(): Record<BenefitKey, number> {
  return { socialSecurity: 0, ssi: 0, va: 0, federalRetirement: 0, railroad: 0 };
}

export function calculateProtectedBenefits(i: ProtectedBenefitsInputs): ProtectedBenefitsOutput {
  const balance = Math.max(0, i.balance || 0);
  const monthlyBenefits = round2(
    Object.values(i.benefits).reduce((s, v) => s + Math.max(0, v || 0), 0),
  );
  if (monthlyBenefits <= 0) {
    return { ok: false, reason: "Enter at least one federal benefit you receive each month." };
  }
  const deposits = Math.min(3, Math.max(1, Math.round(i.depositsInLookback || 2)));
  const lookbackDeposits = round2(monthlyBenefits * deposits);

  const notes: string[] = [
    "The bank must do this review within two business days of getting a garnishment order, and you don't have to ask for it.",
    "Money above the protected amount isn't automatically safe, but your state may protect more. You may have to claim that protection yourself.",
    "Keeping benefit money in a separate account with no other deposits makes it easier to show what is protected.",
  ];

  if (!i.directDeposit) {
    return {
      ok: true,
      status: "not-automatic",
      statusLabel: "Automatic protection may not apply",
      statusNote:
        "The automatic two-month protection only covers benefits paid by direct deposit. Federal benefits are still generally exempt from private creditors, but you may have to prove it to the court yourself.",
      balance,
      monthlyBenefits,
      lookbackDeposits,
      protectedAmount: 0,
      atRiskAmount: balance,
      notes,
    };
  }

  const protectedAmount = round2(Math.min(lookbackDeposits, balance));
  const atRiskAmount = round2(Math.max(0, balance - protectedAmount));

  if (i.debtType !== "private") {
    return {
      ok: true,
      status: "not-automatic",
      statusLabel: "Different rules apply to this debt",
      statusNote:
        i.debtType === "federal"
          ? "The federal government can collect some debts from benefits that private creditors can't touch, so this protection may not hold for this debt."
          : "Child support orders can reach federal benefits, so the automatic protection may not apply to this debt.",
      balance,
      monthlyBenefits,
      lookbackDeposits,
      protectedAmount: 0,
      atRiskAmount: balance,
      notes,
    };
  }

  const status: ProtectedStatus = atRiskAmount > 0 ? "partly-protected" : "fully-protected";
  return {
    ok: true,
    status,
    statusLabel: status === "fully-protected" ? "Your whole balance is protected" : "Part of your balance may be at risk",
    statusNote:
      status === "fully-protected"
        ? "Your balance is no more than two months of direct-deposited benefits, so the bank must leave all of it available to you."
        : "The bank must protect up to two months of benefits. Money above that, often from savings or other deposits, may be frozen.",
    balance,
    monthlyBenefits,
    lookbackDeposits,
    protectedAmount,
    atRiskAmount,
    notes,
  };
}
