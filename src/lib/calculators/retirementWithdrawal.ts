// src/lib/calculators/retirementWithdrawal.ts
//
// Retirement Savings Withdrawal Cost Calculator — what it really costs
// to take money out of a traditional 401(k), 403(b) or IRA to pay debt.
//
// Sources (IRS):
//  - Taxable distributions not rolled over are included in income in the
//    year received (IRS 401(k) Resource Guide, General Distribution Rules).
//  - Distributions before age 59½ may owe a 10% additional tax unless an
//    exception applies (same page; Form 5329).
//  - Taxable 401(k)/403(b) distributions paid to you have 20% mandatory
//    federal withholding (same page). Withholding is a prepayment, not
//    the final tax.
// Roth accounts are out of scope. Pure functions; educational only.

import { round2 } from "@/lib/calculators/seniorMath";

export type AccountType = "employer" | "ira";

export const ACCOUNT_OPTIONS: { value: AccountType; label: string }[] = [
  { value: "employer", label: "401(k), 403(b) or other workplace plan" },
  { value: "ira", label: "Traditional IRA" },
];

export const FEDERAL_BRACKET_OPTIONS: { value: string; label: string }[] = [
  { value: "0", label: "0% (little or no taxable income)" },
  { value: "0.10", label: "10%" },
  { value: "0.12", label: "12%" },
  { value: "0.22", label: "22%" },
  { value: "0.24", label: "24%" },
  { value: "0.32", label: "32%" },
  { value: "0.35", label: "35%" },
  { value: "0.37", label: "37%" },
];

export const EARLY_PENALTY_RATE = 0.1;
export const EMPLOYER_WITHHOLDING_RATE = 0.2;

export interface WithdrawalInputs {
  /** Amount of debt the person wants to pay off. */
  debtToPay: number;
  accountType: AccountType;
  under59Half: boolean;
  /** Federal marginal rate as a decimal. */
  federalRate: number;
  /** State income tax rate in percent. */
  stateRatePct: number;
  /** Optional illustration of growth given up. */
  yearsOfGrowth: number;
  growthRatePct: number;
}

export interface WithdrawalResult {
  ok: true;
  combinedRate: number;
  grossWithdrawal: number;
  federalTax: number;
  stateTax: number;
  earlyPenalty: number;
  totalCost: number;
  /** Savings used per $1 of debt paid. */
  costPerDollar: number;
  /** 20% withheld up front on a workplace-plan payout (null for IRAs). */
  withheldUpFront: number | null;
  lostGrowth: number;
  notes: string[];
}

export type WithdrawalOutput = WithdrawalResult | { ok: false; reason: string };

export function calculateWithdrawalCost(i: WithdrawalInputs): WithdrawalOutput {
  const debt = Math.max(0, i.debtToPay || 0);
  if (debt <= 0) return { ok: false, reason: "Enter how much debt you want to pay off." };
  const fed = Math.min(0.37, Math.max(0, i.federalRate || 0));
  const state = Math.min(15, Math.max(0, i.stateRatePct || 0)) / 100;
  const penalty = i.under59Half ? EARLY_PENALTY_RATE : 0;
  const combinedRate = fed + state + penalty;
  if (combinedRate >= 0.95) return { ok: false, reason: "Check the tax rates you entered." };

  const grossWithdrawal = round2(debt / (1 - combinedRate));
  const federalTax = round2(grossWithdrawal * fed);
  const stateTax = round2(grossWithdrawal * state);
  const earlyPenalty = round2(grossWithdrawal * penalty);
  const totalCost = round2(federalTax + stateTax + earlyPenalty);

  const years = Math.min(40, Math.max(0, Math.round(i.yearsOfGrowth || 0)));
  const g = Math.min(15, Math.max(0, i.growthRatePct || 0)) / 100;
  const lostGrowth = round2(grossWithdrawal * (Math.pow(1 + g, years) - 1));

  const notes = [
    "Money taken out of a traditional 401(k) or IRA counts as taxable income for the year, so it can also raise the tax on your Social Security.",
    "While it stays in the account, retirement savings are usually protected from ordinary debt collectors. Once it's in your bank account, that protection can be lost.",
    "This uses one tax rate for the whole withdrawal. A large withdrawal can push part of it into a higher bracket.",
  ];
  if (i.under59Half) {
    notes.push("Some withdrawals before 59½ are exempt from the 10% additional tax, for example after a qualifying disability.");
  }

  return {
    ok: true,
    combinedRate,
    grossWithdrawal,
    federalTax,
    stateTax,
    earlyPenalty,
    totalCost,
    costPerDollar: round2(grossWithdrawal / debt),
    withheldUpFront: i.accountType === "employer" ? round2(grossWithdrawal * EMPLOYER_WITHHOLDING_RATE) : null,
    lostGrowth,
    notes,
  };
}
