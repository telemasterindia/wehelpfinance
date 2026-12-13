// src/lib/calculators/seniorCalculators.test.ts
//
// Unit tests for the three senior calculators. Protected-amount cases
// follow the examples in 31 CFR Part 212, Appendix C (lesser of two
// months of benefits or the balance).
//
// Run (Node 22+, no project install needed):
//   npx --yes tsx --tsconfig tsconfig.json --test src/lib/calculators/seniorCalculators.test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateProtectedBenefits, emptyBenefits } from "@/lib/calculators/protectedBenefits";
import { calculateFixedIncomeDebt } from "@/lib/calculators/fixedIncomeDebt";
import { calculateWithdrawalCost } from "@/lib/calculators/retirementWithdrawal";
import { payoffMonths } from "@/lib/calculators/seniorMath";

const benefits = (ss: number, va = 0) => ({ ...emptyBenefits(), socialSecurity: ss, va });

test("protected: balance below two months of benefits is fully protected", () => {
  const r = calculateProtectedBenefits({ balance: 2500, benefits: benefits(1400), depositsInLookback: 2, directDeposit: true, debtType: "private" });
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.status, "fully-protected");
  assert.equal(r.protectedAmount, 2500);
  assert.equal(r.atRiskAmount, 0);
});

test("protected: balance above two months — excess at risk", () => {
  const r = calculateProtectedBenefits({ balance: 5000, benefits: benefits(1400, 600), depositsInLookback: 2, directDeposit: true, debtType: "private" });
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.lookbackDeposits, 4000);
  assert.equal(r.protectedAmount, 4000);
  assert.equal(r.atRiskAmount, 1000);
  assert.equal(r.status, "partly-protected");
});

test("protected: paper check or federal/child support debt is not automatic", () => {
  const a = calculateProtectedBenefits({ balance: 1000, benefits: benefits(1400), depositsInLookback: 2, directDeposit: false, debtType: "private" });
  const b = calculateProtectedBenefits({ balance: 1000, benefits: benefits(1400), depositsInLookback: 2, directDeposit: true, debtType: "childSupport" });
  assert.ok(a.ok && a.status === "not-automatic" && a.protectedAmount === 0);
  assert.ok(b.ok && b.status === "not-automatic");
});

test("protected: no benefits entered is blocked", () => {
  const r = calculateProtectedBenefits({ balance: 1000, benefits: emptyBenefits(), depositsInLookback: 2, directDeposit: true, debtType: "private" });
  assert.equal(r.ok, false);
});

test("payoffMonths: standard amortization and never-pays-off", () => {
  assert.equal(payoffMonths(1000, 0, 100), 10);
  // $5,000 at 24% with $150/mo → n = -ln(1 - 0.02·5000/150)/ln(1.02) ≈ 55.5 → 56 months
  assert.equal(payoffMonths(5000, 24, 150), 56);
  assert.equal(payoffMonths(5000, 24, 100), null);
});

test("fixed income: shortfall when minimums exceed what is left", () => {
  const r = calculateFixedIncomeDebt({
    income: { socialSecurity: 1900, pension: 0, otherIncome: 0 },
    expenses: { housing: 900, utilities: 200, food: 350, health: 200, transport: 150, otherExpenses: 50 },
    debtBalance: 15000, averageApr: 24, minimumPayments: 400,
  });
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.leftAfterEssentials, 50);
  assert.equal(r.leftAfterMinimums, -350);
  assert.equal(r.status, "shortfall");
  assert.equal(r.leftoverMonths, null);
});

test("fixed income: manageable budget pays off faster with leftover", () => {
  const r = calculateFixedIncomeDebt({
    income: { socialSecurity: 2400, pension: 1200, otherIncome: 0 },
    expenses: { housing: 1000, utilities: 200, food: 400, health: 200, transport: 150, otherExpenses: 100 },
    debtBalance: 6000, averageApr: 22, minimumPayments: 180,
  });
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.status, "manageable");
  assert.ok(r.leftoverMonths !== null && r.minimumsMonths !== null && r.leftoverMonths < r.minimumsMonths);
});

test("withdrawal: gross-up for taxes and early penalty", () => {
  const r = calculateWithdrawalCost({ debtToPay: 10000, accountType: "employer", under59Half: true, federalRate: 0.12, stateRatePct: 5, yearsOfGrowth: 0, growthRatePct: 0 });
  assert.ok(r.ok);
  if (!r.ok) return;
  // 10,000 / (1 - 0.27) = 13,698.63
  assert.equal(r.grossWithdrawal, 13698.63);
  assert.equal(r.totalCost, Math.round((r.federalTax + r.stateTax + r.earlyPenalty) * 100) / 100);
  assert.equal(r.earlyPenalty, 1369.86);
  assert.equal(r.withheldUpFront, 2739.73);
});

test("withdrawal: 0% bracket, over 59½, IRA has no cost and no mandatory withholding", () => {
  const r = calculateWithdrawalCost({ debtToPay: 5000, accountType: "ira", under59Half: false, federalRate: 0, stateRatePct: 0, yearsOfGrowth: 10, growthRatePct: 5 });
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.grossWithdrawal, 5000);
  assert.equal(r.totalCost, 0);
  assert.equal(r.withheldUpFront, null);
  assert.equal(r.lostGrowth, 3144.47);
});
