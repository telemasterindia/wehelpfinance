// src/lib/calculators/insolvency.test.ts
//
// Unit tests for the Canceled-Debt Insolvency Calculator engine.
// Fixtures 1–2 are the worked examples in IRS Publication 4681
// ("Insolvency" section), so the engine is checked against the
// IRS's own numbers, not only against itself.
//
// Run (Node 22+, no project install needed):
//   npx --yes tsx --tsconfig tsconfig.json --test src/lib/calculators/insolvency.test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  calculateInsolvency,
  emptyAssets,
  emptyLiabilities,
  validateInsolvency,
  ASSET_FIELDS,
  LIABILITY_FIELDS,
} from "@/lib/calculators/insolvency";
import type { InsolvencyInputs } from "@/lib/calculators/insolvency";

function inputs(
  canceledDebt: number,
  liabilities: Partial<InsolvencyInputs["liabilities"]>,
  assets: Partial<InsolvencyInputs["assets"]>,
  marginalRate: number | null = null,
): InsolvencyInputs {
  return {
    canceledDebt,
    liabilities: { ...emptyLiabilities(), ...liabilities },
    assets: { ...emptyAssets(), ...assets },
    marginalRate,
  };
}

test("Pub 4681 example 1: insolvent by more than the canceled debt → all excluded", () => {
  // $15,000 liabilities, $7,000 assets, $5,000 canceled → exclude $5,000.
  const r = calculateInsolvency(inputs(5000, { creditCards: 15000 }, { cash: 7000 }));
  assert.equal(r.ok, true);
  if (!r.ok) return;
  assert.equal(r.insolvencyAmount, 8000);
  assert.equal(r.excludedAmount, 5000);
  assert.equal(r.taxableAmount, 0);
  assert.equal(r.status, "fully-excluded");
});

test("Pub 4681 example 2: exclusion limited to the insolvency amount", () => {
  // $10,000 liabilities, $7,000 assets, $5,000 canceled → exclude $3,000, $2,000 income.
  const r = calculateInsolvency(inputs(5000, { creditCards: 10000 }, { vehicles: 7000 }));
  assert.equal(r.ok, true);
  if (!r.ok) return;
  assert.equal(r.insolvencyAmount, 3000);
  assert.equal(r.excludedAmount, 3000);
  assert.equal(r.taxableAmount, 2000);
  assert.equal(r.status, "partially-excluded");
});

test("Pub 4681 example 3: each joint debtor computes separately on their share", () => {
  // Spouse A: $15,000 L, $10,000 A, $7,500 share → excludes $5,000.
  const a = calculateInsolvency(inputs(7500, { creditCards: 15000 }, { cash: 10000 }));
  // Spouse B: $9,000 L, $5,000 A, $2,500 share → excludes all $2,500.
  const b = calculateInsolvency(inputs(2500, { creditCards: 9000 }, { cash: 5000 }));
  assert.ok(a.ok && b.ok);
  if (!a.ok || !b.ok) return;
  assert.equal(a.excludedAmount, 5000);
  assert.equal(a.taxableAmount, 2500);
  assert.equal(b.excludedAmount, 2500);
  assert.equal(b.taxableAmount, 0);
});

test("assets equal to or above liabilities → not insolvent, all taxable", () => {
  const r = calculateInsolvency(
    inputs(6000, { creditCards: 10000, autoLoans: 8000 }, { cash: 2000, retirement: 16000 }),
  );
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.insolvencyAmount, 0);
  assert.equal(r.netPosition, 0);
  assert.equal(r.excludedAmount, 0);
  assert.equal(r.taxableAmount, 6000);
  assert.equal(r.status, "not-insolvent");
});

test("retirement accounts count as assets (Pub 4681)", () => {
  const without = calculateInsolvency(inputs(6000, { creditCards: 20000 }, { cash: 5000 }));
  const withRetirement = calculateInsolvency(
    inputs(6000, { creditCards: 20000 }, { cash: 5000, retirement: 12000 }),
  );
  assert.ok(without.ok && withRetirement.ok);
  if (!without.ok || !withRetirement.ok) return;
  assert.equal(without.excludedAmount, 6000);
  assert.equal(withRetirement.insolvencyAmount, 3000);
  assert.equal(withRetirement.excludedAmount, 3000);
});

test("tax estimate uses the chosen marginal rate on the taxable part only", () => {
  const r = calculateInsolvency(inputs(5000, { creditCards: 10000 }, { cash: 7000 }, 0.22));
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.estimatedFederalTax, 440); // 2,000 × 22%
  assert.equal(r.estimatedTaxAvoided, 660); // 3,000 × 22%
});

test("tax estimate is null when skipped", () => {
  const r = calculateInsolvency(inputs(5000, { creditCards: 10000 }, { cash: 7000 }));
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.estimatedFederalTax, null);
  assert.equal(r.estimatedTaxAvoided, null);
});

test("all liability and asset fields are summed", () => {
  const liabilities = Object.fromEntries(
    LIABILITY_FIELDS.map((f) => [f.key, 1000]),
  ) as Partial<InsolvencyInputs["liabilities"]>;
  const assets = Object.fromEntries(
    ASSET_FIELDS.map((f) => [f.key, 500]),
  ) as Partial<InsolvencyInputs["assets"]>;
  const r = calculateInsolvency(inputs(1000, liabilities, assets));
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.totalLiabilities, LIABILITY_FIELDS.length * 1000);
  assert.equal(r.totalAssets, ASSET_FIELDS.length * 500);
});

test("1099-C threshold note appears below $600 only", () => {
  const small = calculateInsolvency(inputs(450, { creditCards: 2000 }, { cash: 100 }));
  const large = calculateInsolvency(inputs(600, { creditCards: 2000 }, { cash: 100 }));
  assert.ok(small.ok && large.ok);
  if (!small.ok || !large.ok) return;
  assert.equal(small.belowFormThreshold, true);
  assert.equal(large.belowFormThreshold, false);
});

test("validation: canceled debt required", () => {
  assert.match(validateInsolvency(inputs(0, { creditCards: 5000 }, {})) ?? "", /canceled/);
});

test("validation: liabilities must include the canceled balance", () => {
  const r = calculateInsolvency(inputs(5000, { creditCards: 3000 }, {}));
  assert.equal(r.ok, false);
});

test("validation: rate must be a fraction between 0 and 1", () => {
  assert.notEqual(validateInsolvency(inputs(5000, { creditCards: 10000 }, {}, 22)), null);
});

test("negative or non-finite field values are ignored, not subtracted", () => {
  const r = calculateInsolvency(
    inputs(5000, { creditCards: 10000, medical: -4000 }, { cash: 7000, vehicles: Number.NaN }),
  );
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.totalLiabilities, 10000);
  assert.equal(r.totalAssets, 7000);
});
