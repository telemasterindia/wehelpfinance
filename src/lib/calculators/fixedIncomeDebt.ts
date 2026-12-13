// src/lib/calculators/fixedIncomeDebt.ts
//
// Retirement Income Debt Check — for people living on Social Security,
// a pension or another fixed income. Compares monthly income with
// essential bills and debt payments, then shows how long the debt takes
// to pay off at the current minimums and at everything left over.
// Standard amortization math (APR/12, fixed payment). Pure functions.
// Educational estimate only; no settlement outcomes are predicted.

import { round2, payoffMonths, payoffInterest } from "@/lib/calculators/seniorMath";

export type IncomeKey = "socialSecurity" | "pension" | "otherIncome";
export type ExpenseKey = "housing" | "utilities" | "food" | "health" | "transport" | "otherExpenses";

export const INCOME_FIELDS: { key: IncomeKey; label: string; help: string }[] = [
  { key: "socialSecurity", label: "Social Security or SSI", help: "What arrives in your account each month." },
  { key: "pension", label: "Pension or annuity", help: "After any tax taken out." },
  { key: "otherIncome", label: "Other monthly income", help: "Part-time work, rent you collect, regular help from family." },
];

export const EXPENSE_FIELDS: { key: ExpenseKey; label: string; help: string }[] = [
  { key: "housing", label: "Rent, mortgage or lot rent", help: "Include property tax and insurance if you pay them yourself." },
  { key: "utilities", label: "Utilities and phone", help: "Power, gas, water, internet, phone." },
  { key: "food", label: "Groceries and household", help: "Food, toiletries, cleaning supplies." },
  { key: "health", label: "Health costs", help: "Medicare or other premiums, copays, prescriptions." },
  { key: "transport", label: "Transportation", help: "Car payment, gas, insurance, rides, transit." },
  { key: "otherExpenses", label: "Everything else", help: "Help for family, pets, church, subscriptions." },
];

export interface FixedIncomeInputs {
  income: Record<IncomeKey, number>;
  expenses: Record<ExpenseKey, number>;
  /** Total of unsecured balances (cards, medical, personal loans). */
  debtBalance: number;
  /** Average APR across those debts, in percent. */
  averageApr: number;
  /** Total minimum payments due each month. */
  minimumPayments: number;
}

export type FixedIncomeStatus = "manageable" | "tight" | "shortfall";

export interface FixedIncomeResult {
  ok: true;
  status: FixedIncomeStatus;
  statusLabel: string;
  statusNote: string;
  totalIncome: number;
  totalEssentials: number;
  leftAfterEssentials: number;
  leftAfterMinimums: number;
  /** Minimum payments as a share of income, 0–1+. */
  debtShareOfIncome: number;
  minimumsMonths: number | null;
  minimumsInterest: number | null;
  leftoverMonths: number | null;
  leftoverInterest: number | null;
  notes: string[];
}

export type FixedIncomeOutput = FixedIncomeResult | { ok: false; reason: string };

const sum = (r: Record<string, number>) => Object.values(r).reduce((s, v) => s + Math.max(0, v || 0), 0);

export function calculateFixedIncomeDebt(i: FixedIncomeInputs): FixedIncomeOutput {
  const totalIncome = round2(sum(i.income));
  if (totalIncome <= 0) return { ok: false, reason: "Enter your monthly income." };
  const balance = Math.max(0, i.debtBalance || 0);
  if (balance <= 0) return { ok: false, reason: "Enter how much you owe on credit cards, medical bills and loans." };
  const apr = Math.min(99.9, Math.max(0, i.averageApr || 0));
  const minimums = Math.max(0, i.minimumPayments || 0);

  const totalEssentials = round2(sum(i.expenses));
  const leftAfterEssentials = round2(totalIncome - totalEssentials);
  const leftAfterMinimums = round2(leftAfterEssentials - minimums);
  const debtShareOfIncome = minimums / totalIncome;

  const minimumsMonths = payoffMonths(balance, apr, minimums);
  const minimumsInterest = payoffInterest(balance, apr, minimums);
  const leftoverPayment = Math.max(minimums, leftAfterEssentials);
  const leftoverMonths = leftAfterEssentials > minimums ? payoffMonths(balance, apr, leftoverPayment) : null;
  const leftoverInterest = leftAfterEssentials > minimums ? payoffInterest(balance, apr, leftoverPayment) : null;

  let status: FixedIncomeStatus;
  if (leftAfterMinimums < 0 || minimumsMonths === null) status = "shortfall";
  else if (debtShareOfIncome >= 0.2 || leftAfterMinimums < totalIncome * 0.1) status = "tight";
  else status = "manageable";

  const statusLabel =
    status === "shortfall"
      ? "Your income doesn't cover bills and minimum payments"
      : status === "tight"
        ? "Your budget is tight"
        : "Your payments look manageable";
  const statusNote =
    status === "shortfall"
      ? minimumsMonths === null && leftAfterMinimums >= 0
        ? "Your minimum payments don't even cover the monthly interest, so the balance won't go down at this pace."
        : `You're about ${Math.abs(leftAfterMinimums).toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })} short each month after essentials and minimum payments.`
      : status === "tight"
        ? "Debt payments take a large share of a fixed income, leaving little room for a surprise bill."
        : "You can cover your bills and minimum payments with some room to spare.";

  const notes = [
    "Minimum payments on credit cards usually drop as the balance falls, which stretches the payoff even longer than shown here.",
    "Social Security and most federal benefits are generally protected from private debt collectors, even when a debt goes unpaid.",
    "If you're behind, a debt specialist can look at options like a lower payment plan or settlement. Results depend on your creditors.",
  ];

  return {
    ok: true,
    status,
    statusLabel,
    statusNote,
    totalIncome,
    totalEssentials,
    leftAfterEssentials,
    leftAfterMinimums,
    debtShareOfIncome,
    minimumsMonths,
    minimumsInterest,
    leftoverMonths,
    leftoverInterest,
    notes,
  };
}
