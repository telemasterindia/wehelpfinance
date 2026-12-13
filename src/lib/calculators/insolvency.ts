// src/lib/calculators/insolvency.ts
//
// Canceled-Debt Insolvency Calculator engine. Pure TypeScript, no
// React, no DOM — fully unit-testable (see insolvency.test.ts).
//
// What it models (and only this), following IRS Publication 4681
// "Canceled Debts, Foreclosures, Repossessions, and Abandonments"
// and the Instructions for Form 982:
//
// - You are insolvent "immediately before the cancellation" to the
//   extent your total liabilities exceed the fair market value (FMV)
//   of your total assets. Insolvency amount = max(0, L − A).
// - The insolvency exclusion is limited to the SMALLER of the debt
//   canceled or the amount of insolvency. Any canceled debt above
//   that is generally taxable as ordinary income.
// - Assets include "the value of everything you own" — including
//   retirement accounts and pension interests, even though those are
//   often protected from creditors. Liabilities include the full
//   balance of the debt being canceled (the balance owed right before
//   the cancellation, not just the forgiven part).
// - Claiming the exclusion requires attaching Form 982 to the return
//   (line 1b box + line 2 amount) and generally reducing tax
//   attributes in Part II.
//
// Field groups mirror the IRS Insolvency Worksheet (Pub 4681) lines,
// combined into fewer inputs; every combined group lists the worksheet
// lines it stands for so the mapping stays auditable.
//
// Deliberately NOT modeled (shown as notes instead): debt canceled in
// a Title 11 bankruptcy case (bankruptcy exclusion applies instead),
// qualified principal residence debt, qualified farm / real property
// business debt, multiple cancellations on different dates, state
// income tax, and the tax-attribute reductions themselves. The tax
// estimate is a flat illustration at ONE marginal rate the user picks;
// a large taxable amount can spill into a higher bracket.

import { round2 } from "@/lib/calculators/debtPayoff";

// ─── Inputs ───────────────────────────────────────────────────────────────────

export type LiabilityKey =
  | "creditCards"
  | "mortgages"
  | "autoLoans"
  | "medical"
  | "studentLoans"
  | "pastDueBills"
  | "incomeTaxes"
  | "judgments"
  | "businessDebts"
  | "investmentDebt"
  | "otherLiabilities";

export type AssetKey =
  | "cash"
  | "realEstate"
  | "vehicles"
  | "retirement"
  | "investments"
  | "lifeInsurance"
  | "personalProperty"
  | "otherAssets";

export interface InsolvencyInputs {
  /** Amount of debt canceled (Form 1099-C box 2, if you received one). */
  canceledDebt: number;
  liabilities: Record<LiabilityKey, number>;
  assets: Record<AssetKey, number>;
  /** Optional marginal federal rate as a fraction (e.g. 0.22) for the
   *  illustrative tax estimate. null = skip the estimate. */
  marginalRate: number | null;
}

export interface FieldMeta<K extends string> {
  key: K;
  label: string;
  help: string;
  /** IRS Insolvency Worksheet line(s) this input stands for. */
  worksheetLines: string;
}

export const LIABILITY_FIELDS: FieldMeta<LiabilityKey>[] = [
  { key: "creditCards", label: "Credit card debt", help: "Include the FULL balance of the debt that was canceled, as owed right before the cancellation.", worksheetLines: "Line 1" },
  { key: "mortgages", label: "Mortgages & home equity loans", help: "All mortgages and HELOCs on any property, including second homes and rentals.", worksheetLines: "Line 2" },
  { key: "autoLoans", label: "Car loans", help: "Remaining payoff balance on all vehicle loans.", worksheetLines: "Line 3" },
  { key: "medical", label: "Medical bills", help: "Unpaid medical and dental bills.", worksheetLines: "Line 4" },
  { key: "studentLoans", label: "Student loans", help: "Federal and private, including loans in deferment.", worksheetLines: "Line 5" },
  { key: "pastDueBills", label: "Past-due bills", help: "Past-due mortgage interest, property taxes, utilities, and childcare costs.", worksheetLines: "Lines 6–9" },
  { key: "incomeTaxes", label: "Income taxes still owed", help: "Federal, state, and local income taxes from prior years that are still unpaid.", worksheetLines: "Line 10" },
  { key: "judgments", label: "Court judgments", help: "Any judgment entered against you that is still unpaid.", worksheetLines: "Line 11" },
  { key: "businessDebts", label: "Business debts", help: "Debts you personally owe from a business, including as a sole proprietor.", worksheetLines: "Line 12" },
  { key: "investmentDebt", label: "Margin & investment loans", help: "Margin debt and other loans secured by investment assets.", worksheetLines: "Line 13" },
  { key: "otherLiabilities", label: "Other debts", help: "Personal loans, payday loans, loans from family, collection accounts, and any other liability.", worksheetLines: "Line 14" },
];

export const ASSET_FIELDS: FieldMeta<AssetKey>[] = [
  { key: "cash", label: "Cash & bank accounts", help: "Checking, savings, and cash on hand.", worksheetLines: "Line 16" },
  { key: "realEstate", label: "Real estate", help: "Fair market value of your home and any other property — not your equity.", worksheetLines: "Line 17" },
  { key: "vehicles", label: "Cars & other vehicles", help: "What each vehicle would sell for today, not its loan balance.", worksheetLines: "Line 18" },
  { key: "retirement", label: "Retirement & pension accounts", help: "401(k), IRA, and pension interests. These count, even though creditors usually can't reach them.", worksheetLines: "Lines 28–29" },
  { key: "investments", label: "Investments", help: "Stocks, bonds, funds, education accounts, business and partnership interests.", worksheetLines: "Lines 25, 30, 33–35" },
  { key: "lifeInsurance", label: "Life insurance cash value", help: "Cash surrender value of whole or universal life policies (term life has none).", worksheetLines: "Line 31" },
  { key: "personalProperty", label: "Household goods & belongings", help: "What you could sell furniture, electronics, jewelry, clothing, tools, collectibles, and hobby gear for.", worksheetLines: "Lines 19–24, 26–27" },
  { key: "otherAssets", label: "Other assets", help: "Security deposits, money owed to you, and anything else of value.", worksheetLines: "Lines 32, 36" },
];

/** 2026 federal marginal rates as listed by the IRS (IR-2025-103,
 *  tax year 2026 inflation adjustments). Used only for the optional,
 *  illustrative estimate. */
export const FEDERAL_RATE_OPTIONS: { value: string; label: string }[] = [
  { value: "", label: "Skip the tax estimate" },
  { value: "0.10", label: "10%" },
  { value: "0.12", label: "12%" },
  { value: "0.22", label: "22%" },
  { value: "0.24", label: "24%" },
  { value: "0.32", label: "32%" },
  { value: "0.35", label: "35%" },
  { value: "0.37", label: "37%" },
];

/** Creditors file Form 1099-C when they cancel $600 or more (IRS,
 *  "About Form 1099-C"). Below that you may get no form, but the
 *  canceled amount is still reportable unless an exclusion applies. */
export const FORM_1099C_THRESHOLD = 600;

export function emptyLiabilities(): Record<LiabilityKey, number> {
  return Object.fromEntries(LIABILITY_FIELDS.map((f) => [f.key, 0])) as Record<LiabilityKey, number>;
}

export function emptyAssets(): Record<AssetKey, number> {
  return Object.fromEntries(ASSET_FIELDS.map((f) => [f.key, 0])) as Record<AssetKey, number>;
}

// ─── Outputs ──────────────────────────────────────────────────────────────────

export type InsolvencyStatus = "fully-excluded" | "partially-excluded" | "not-insolvent";

export interface InsolvencyResult {
  ok: true;
  canceledDebt: number;
  totalLiabilities: number;
  totalAssets: number;
  /** max(0, liabilities − assets) */
  insolvencyAmount: number;
  /** liabilities − assets (can be negative = net worth) */
  netPosition: number;
  /** Amount that may be excluded under the insolvency exclusion. */
  excludedAmount: number;
  /** Canceled debt that would still be taxable. */
  taxableAmount: number;
  status: InsolvencyStatus;
  statusLabel: string;
  statusNote: string;
  /** Illustrative federal tax on the taxable part, or null if skipped. */
  estimatedFederalTax: number | null;
  /** Federal tax the exclusion avoids, at the same rate, or null. */
  estimatedTaxAvoided: number | null;
  /** Below the $600 filing threshold — a 1099-C may not arrive. */
  belowFormThreshold: boolean;
  notes: string[];
}

export interface InsolvencyError {
  ok: false;
  reason: string;
}

export type InsolvencyOutput = InsolvencyResult | InsolvencyError;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function sumValues(rec: Record<string, number>): number {
  return round2(
    Object.values(rec).reduce((s, v) => s + (Number.isFinite(v) && v > 0 ? v : 0), 0),
  );
}

function usd(n: number): string {
  return `$${Math.round(n).toLocaleString("en-US")}`;
}

// ─── Validation ───────────────────────────────────────────────────────────────

export function validateInsolvency(i: InsolvencyInputs): string | null {
  if (!(i.canceledDebt > 0)) return "Enter the amount of debt that was canceled.";
  const liabilities = sumValues(i.liabilities);
  if (liabilities < i.canceledDebt)
    return "Your total debts must include the full balance of the canceled debt as it stood right before the cancellation — add it to the matching debt line.";
  if (i.marginalRate !== null && !(i.marginalRate > 0 && i.marginalRate < 1))
    return "Pick a federal tax rate, or skip the estimate.";
  return null;
}

// ─── Core calculation ─────────────────────────────────────────────────────────

export function calculateInsolvency(i: InsolvencyInputs): InsolvencyOutput {
  const invalid = validateInsolvency(i);
  if (invalid) return { ok: false, reason: invalid };

  const canceledDebt = round2(i.canceledDebt);
  const totalLiabilities = sumValues(i.liabilities);
  const totalAssets = sumValues(i.assets);
  const netPosition = round2(totalLiabilities - totalAssets);
  const insolvencyAmount = Math.max(0, netPosition);
  const excludedAmount = round2(Math.min(canceledDebt, insolvencyAmount));
  const taxableAmount = round2(canceledDebt - excludedAmount);

  let status: InsolvencyStatus;
  let statusLabel: string;
  let statusNote: string;
  if (insolvencyAmount <= 0) {
    status = "not-insolvent";
    statusLabel = "Not insolvent by these numbers";
    statusNote = `Your assets (${usd(totalAssets)}) are at least equal to your debts (${usd(totalLiabilities)}), so the insolvency exclusion would not apply. The full ${usd(canceledDebt)} would generally be taxable unless another exception or exclusion applies.`;
  } else if (excludedAmount >= canceledDebt) {
    status = "fully-excluded";
    statusLabel = "Insolvent — the full amount may be excluded";
    statusNote = `You were insolvent by ${usd(insolvencyAmount)}, which is at least the ${usd(canceledDebt)} canceled. By these numbers, all of it may be excluded from income by filing Form 982.`;
  } else {
    status = "partially-excluded";
    statusLabel = "Partly insolvent — part may be excluded";
    statusNote = `You were insolvent by ${usd(insolvencyAmount)}. That much of the ${usd(canceledDebt)} canceled may be excluded; the remaining ${usd(taxableAmount)} would generally be taxable.`;
  }

  const estimatedFederalTax =
    i.marginalRate === null ? null : round2(taxableAmount * i.marginalRate);
  const estimatedTaxAvoided =
    i.marginalRate === null ? null : round2(excludedAmount * i.marginalRate);
  const belowFormThreshold = canceledDebt < FORM_1099C_THRESHOLD;

  const notes: string[] = [
    "Insolvency is measured immediately before the debt was canceled, so use values from that date, not today.",
    "Assets are counted at fair market value: what you could sell them for, not what you paid.",
  ];
  if (excludedAmount > 0) {
    notes.push(
      "To claim the exclusion, attach Form 982 to your federal return: check the box on line 1b and enter the excluded amount on line 2. The exclusion generally reduces certain tax attributes (Part II of Form 982).",
    );
  }
  if (belowFormThreshold) {
    notes.push(
      `Creditors only have to send Form 1099-C when they cancel ${usd(FORM_1099C_THRESHOLD)} or more. Canceled debt below that is still reportable income unless an exclusion applies.`,
    );
  }
  if (estimatedFederalTax !== null) {
    notes.push(
      "The tax estimate applies one marginal rate to the taxable amount. A large amount can push part of it into a higher bracket, and state income tax is not included.",
    );
  }
  notes.push(
    "If the canceled debt was joint (for example, with a spouse), each person figures insolvency separately, using their own assets, their own liabilities, and their share of the canceled debt.",
  );
  notes.push(
    "If the debt was canceled in a Chapter 7, 11, or 13 bankruptcy case, the bankruptcy exclusion applies instead. Mortgage debt on your main home and farm or business real property debt have their own rules.",
  );

  return {
    ok: true,
    canceledDebt,
    totalLiabilities,
    totalAssets,
    insolvencyAmount,
    netPosition,
    excludedAmount,
    taxableAmount,
    status,
    statusLabel,
    statusNote,
    estimatedFederalTax,
    estimatedTaxAvoided,
    belowFormThreshold,
    notes,
  };
}
