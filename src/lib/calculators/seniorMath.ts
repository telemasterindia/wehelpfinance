// src/lib/calculators/seniorMath.ts — small shared helpers for the senior calculators.
export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Months to pay off a balance with a fixed monthly payment at an APR.
 * Returns null when the payment never covers the monthly interest.
 */
export function payoffMonths(balance: number, aprPct: number, payment: number): number | null {
  if (balance <= 0) return 0;
  if (payment <= 0) return null;
  const r = aprPct / 100 / 12;
  if (r === 0) return Math.ceil(balance / payment);
  if (payment <= balance * r) return null;
  return Math.ceil(-Math.log(1 - (r * balance) / payment) / Math.log(1 + r));
}

/** Total interest paid over a fixed-payment payoff, simulated month by month. */
export function payoffInterest(balance: number, aprPct: number, payment: number): number | null {
  const months = payoffMonths(balance, aprPct, payment);
  if (months === null) return null;
  const r = aprPct / 100 / 12;
  let b = balance;
  let interest = 0;
  for (let m = 0; m < months && b > 0; m++) {
    const int = b * r;
    interest += int;
    b = b + int - Math.min(payment, b + int);
  }
  return round2(interest);
}
