// src/components/tools/FixedIncomeDebtCalculator.tsx
//
// Retirement Income Debt Check — fixed-income budget vs. debt payments,
// with payoff time at the minimums and at everything left over.
// Analytics send bands only — never dollar amounts.

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import {
  calculateFixedIncomeDebt,
  INCOME_FIELDS,
  EXPENSE_FIELDS,
} from "@/lib/calculators/fixedIncomeDebt";
import type { ExpenseKey, IncomeKey } from "@/lib/calculators/fixedIncomeDebt";
import { fmtUSD, fmtMonths, parseMoney } from "@/lib/calculators/debtPayoff";
import { trackToolEvent } from "@/lib/calculators/track";
import { ToolReportActions } from "@/components/tools/ToolReportActions";
import { reportDateLabel } from "@/lib/calculators/report";
import { ToolField } from "@/components/tools/ToolField";
import { StatCard } from "@/components/tools/ToolCharts";
import { CostBars } from "@/components/tools/ComparisonCharts";
import { HeroStat, NoticeBox } from "@/components/tools/ResultBlocks";
import { InlineConsultationCard } from "@/components/shared/InlineConsultationCard";
import { ResultsWithConsultation } from "@/components/tools/ResultsWithConsultation";

const TOOL = "fixed_income_debt";

const INCOME_PH: Record<IncomeKey, string> = { socialSecurity: "1,900", pension: "600", otherIncome: "0" };
const EXPENSE_PH: Record<ExpenseKey, string> = {
  housing: "1,000",
  utilities: "220",
  food: "380",
  health: "250",
  transport: "180",
  otherExpenses: "100",
};

function blank<K extends string>(fields: readonly { key: K }[]): Record<K, string> {
  return Object.fromEntries(fields.map((f) => [f.key, ""])) as Record<K, string>;
}
function parse<K extends string>(r: Record<K, string>): Record<K, number> {
  return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, parseMoney(v as string)])) as Record<K, number>;
}
function debtBand(n: number): string {
  if (n < 5000) return "under_5k";
  if (n < 15000) return "5k_15k";
  if (n < 30000) return "15k_30k";
  return "30k_plus";
}
const showMonths = (m: number | null) => (m === null ? "Never at this pace" : fmtMonths(m));

export function FixedIncomeDebtCalculator() {
  const [income, setIncome] = useState<Record<IncomeKey, string>>(() => blank(INCOME_FIELDS));
  const [expenses, setExpenses] = useState<Record<ExpenseKey, string>>(() => blank(EXPENSE_FIELDS));
  const [debt, setDebt] = useState("");
  const [apr, setApr] = useState("");
  const [minimums, setMinimums] = useState("");
  const completedHash = useRef("");

  useEffect(() => {
    trackToolEvent("calculator_viewed", { tool: TOOL });
  }, []);

  const incomeNums = useMemo(() => parse(income), [income]);
  const expenseNums = useMemo(() => parse(expenses), [expenses]);
  const totalIncome = Object.values(incomeNums).reduce((s, v) => s + v, 0);
  const debtNum = parseMoney(debt);
  const ready = totalIncome > 0 && debtNum > 0 && minimums.trim() !== "";

  const output = useMemo(
    () =>
      ready
        ? calculateFixedIncomeDebt({
            income: incomeNums,
            expenses: expenseNums,
            debtBalance: debtNum,
            averageApr: apr.trim() === "" ? 22 : Number(apr.replace(/[^0-9.]/g, "")) || 0,
            minimumPayments: parseMoney(minimums),
          })
        : null,
    [ready, incomeNums, expenseNums, debtNum, apr, minimums],
  );
  const result = output && output.ok ? output : null;
  const blockingReason = output && !output.ok ? output.reason : null;

  const stillNeeded: string[] = [];
  if (!(totalIncome > 0)) stillNeeded.push("your monthly income");
  if (!(debtNum > 0)) stillNeeded.push("how much you owe");
  if (minimums.trim() === "") stillNeeded.push("your monthly minimum payments");

  useEffect(() => {
    if (!result) return;
    const hash = `${result.status}|${debtBand(debtNum)}`;
    if (hash === completedHash.current) return;
    const t = setTimeout(() => {
      completedHash.current = hash;
      trackToolEvent("calculation_completed", { tool: TOOL, status: result.status, debt_band: debtBand(debtNum) });
    }, 900);
    return () => clearTimeout(t);
  }, [result, debtNum]);

  const heroTone = result?.status === "manageable" ? "success" : result?.status === "shortfall" ? "destructive" : "primary";

  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-border bg-card p-5 sm:p-6">
        <h2 className="!m-0 font-display text-lg text-foreground">Monthly income</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          {INCOME_FIELDS.map((f) => (
            <div key={f.key}>
              <ToolField
                id={`fi-i-${f.key}`}
                label={f.label}
                prefix="$"
                value={income[f.key]}
                onChange={(e) => setIncome((p) => ({ ...p, [f.key]: e.target.value }))}
                placeholder={INCOME_PH[f.key]}
              />
              <p className="mt-1.5 text-xs text-muted-foreground">{f.help}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 border-t border-border pt-5">
          <h2 className="!m-0 font-display text-lg text-foreground">Monthly essentials</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-3">
            {EXPENSE_FIELDS.map((f) => (
              <div key={f.key}>
                <ToolField
                  id={`fi-e-${f.key}`}
                  label={f.label}
                  prefix="$"
                  value={expenses[f.key]}
                  onChange={(e) => setExpenses((p) => ({ ...p, [f.key]: e.target.value }))}
                  placeholder={EXPENSE_PH[f.key]}
                />
                <p className="mt-1.5 text-xs text-muted-foreground">{f.help}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 border-t border-border pt-5">
          <h2 className="!m-0 font-display text-lg text-foreground">Your debts</h2>
          <p className="mb-3 mt-1 text-sm text-muted-foreground">
            Credit cards, medical bills and personal loans. Leave out your mortgage and car loan if you listed them above.
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            <ToolField id="fi-debt" label="Total you owe" prefix="$" value={debt} onChange={(e) => setDebt(e.target.value)} placeholder="14,000" required />
            <ToolField id="fi-min" label="Minimum payments each month" prefix="$" value={minimums} onChange={(e) => setMinimums(e.target.value)} placeholder="420" required />
            <div>
              <ToolField id="fi-apr" label="Average interest rate" suffix="%" value={apr} onChange={(e) => setApr(e.target.value)} placeholder="22" />
              <p className="mt-1.5 text-xs text-muted-foreground">Not sure? Leave it blank and we use 22%.</p>
            </div>
          </div>
        </div>

        {blockingReason && (
          <div className="mt-4">
            <NoticeBox tone="amber">{blockingReason}</NoticeBox>
          </div>
        )}
      </div>

      <ResultsWithConsultation
        form={<InlineConsultationCard toolName={TOOL} source="fixed_income_debt_calculator" />}
        report={
          <>
            <div aria-live="polite" className="sr-only">
              {result
                ? `${result.statusLabel}. Left after bills and minimum payments: ${fmtUSD(result.leftAfterMinimums)}.`
                : blockingReason ?? (stillNeeded.length ? `Still needed: ${stillNeeded.join(", ")}.` : "")}
            </div>

            {!result ? (
              <div className="rounded-3xl border border-dashed border-border bg-card/60 p-8 text-center">
                <Sparkles className="mx-auto h-8 w-8 text-primary/50" aria-hidden="true" />
                <p className="mt-3 font-display text-lg text-foreground">Your debt check appears here</p>
                {stillNeeded.length > 0 || blockingReason ? (
                  <p className="mt-1.5 text-sm font-medium text-foreground">
                    {blockingReason ?? `Still needed: ${stillNeeded.join(", ")}.`}
                  </p>
                ) : null}
                <p className="mt-1.5 text-sm text-muted-foreground">Results update as you type. Nothing is saved or submitted.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <HeroStat
                  eyebrow={result.statusLabel}
                  value={fmtUSD(result.leftAfterMinimums)}
                  sub="left each month after essentials and minimum payments"
                  tone={heroTone}
                />
                <p className="rounded-2xl border border-border bg-card p-4 text-sm leading-relaxed text-muted-foreground">
                  {result.statusNote}
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <StatCard label="Debt payments" value={`${Math.round(result.debtShareOfIncome * 100)}%`} sub="of your monthly income" tone="primary" />
                  <StatCard label="After essentials" value={fmtUSD(result.leftAfterEssentials)} sub="before debt payments" />
                  <StatCard label="Paying minimums" value={showMonths(result.minimumsMonths)} sub={result.minimumsInterest !== null ? `${fmtUSD(result.minimumsInterest)} interest` : "balance won't shrink"} />
                  <StatCard
                    label="Paying all that's left"
                    value={showMonths(result.leftoverMonths)}
                    sub={result.leftoverInterest !== null ? `${fmtUSD(result.leftoverInterest)} interest` : "no room above minimums"}
                    tone={result.leftoverMonths !== null ? "success" : "default"}
                  />
                </div>

                <div className="rounded-3xl border border-border bg-card p-5 sm:p-6">
                  <h3 className="!mt-0 font-display text-lg text-foreground">Where your monthly income goes</h3>
                  <CostBars
                    ariaLabel="Monthly income compared with essentials and minimum debt payments"
                    items={[
                      { label: "Income", value: result.totalIncome, tone: "muted" },
                      { label: "Essentials", value: result.totalEssentials, tone: "primary" },
                      { label: "Minimum debt payments", value: Math.max(0, result.totalIncome - result.totalEssentials - result.leftAfterMinimums), tone: "destructive" },
                      { label: "Left over", value: Math.max(0, result.leftAfterMinimums), tone: "success" },
                    ]}
                  />
                </div>

                <div className="space-y-2 rounded-2xl border border-border bg-card p-4 text-sm leading-relaxed">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Good to know</p>
                  <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
                    {result.notes.map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                  </ul>
                  <p className="text-muted-foreground">
                    Want a lower monthly payment?{" "}
                    <Link
                      href="/get-help"
                      onClick={() => trackToolEvent("cta_clicked", { tool: TOOL, cta: "get_help" })}
                      className="font-semibold text-primary underline-offset-2 hover:underline"
                    >
                      Get a free debt review →
                    </Link>
                  </p>
                </div>

                <ToolReportActions
                  data={{
                    toolSlug: TOOL,
                    title: "Retirement Income Debt Check",
                    generatedLabel: reportDateLabel(),
                    snapshot: [
                      { label: "Monthly income", value: fmtUSD(result.totalIncome) },
                      { label: "Monthly essentials", value: fmtUSD(result.totalEssentials) },
                      { label: "Debt owed", value: fmtUSD(debtNum) },
                    ],
                    results: [
                      { label: "Left after bills and minimums", value: fmtUSD(result.leftAfterMinimums), hint: result.statusLabel },
                      { label: "Payoff at minimum payments", value: showMonths(result.minimumsMonths) },
                      { label: "Payoff using everything left", value: showMonths(result.leftoverMonths) },
                    ],
                    assumptions: result.notes,
                    nextSteps: [
                      "Check whether any bill can drop, like a phone plan or insurance.",
                      "Pay the highest-interest debt first if you have money left over.",
                      "Talk to our team for free if minimum payments don't fit your income.",
                    ],
                    methodology: [
                      "Payoff time uses standard amortization: interest at APR ÷ 12 each month and a fixed monthly payment.",
                      "\"Paying all that's left\" puts everything left after essentials toward the debt.",
                    ],
                    extraNote: "Educational estimate only. WeHelpFinance does not promise any result with creditors.",
                  }}
                />
              </div>
            )}
          </>
        }
      />
    </div>
  );
}
