// src/components/tools/RetirementWithdrawalCalculator.tsx
//
// Retirement Savings Withdrawal Cost Calculator — taxes, 10% early
// withdrawal tax and growth given up when a traditional 401(k), 403(b)
// or IRA is cashed out to pay debt. Analytics send bands only.

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import {
  calculateWithdrawalCost,
  ACCOUNT_OPTIONS,
  FEDERAL_BRACKET_OPTIONS,
} from "@/lib/calculators/retirementWithdrawal";
import type { AccountType } from "@/lib/calculators/retirementWithdrawal";
import { fmtUSD, parseMoney } from "@/lib/calculators/debtPayoff";
import { trackToolEvent } from "@/lib/calculators/track";
import { ToolReportActions } from "@/components/tools/ToolReportActions";
import { reportDateLabel } from "@/lib/calculators/report";
import { ToolField } from "@/components/tools/ToolField";
import { ToolSelect } from "@/components/tools/ToolSelect";
import { StatCard } from "@/components/tools/ToolCharts";
import { CostBars } from "@/components/tools/ComparisonCharts";
import { HeroStat, NoticeBox } from "@/components/tools/ResultBlocks";
import { InlineConsultationCard } from "@/components/shared/InlineConsultationCard";
import { ResultsWithConsultation } from "@/components/tools/ResultsWithConsultation";

const TOOL = "retirement_withdrawal";

const AGE_OPTIONS = [
  { value: "over", label: "59½ or older" },
  { value: "under", label: "Under 59½" },
];

function amountBand(n: number): string {
  if (n < 5000) return "under_5k";
  if (n < 15000) return "5k_15k";
  if (n < 40000) return "15k_40k";
  return "40k_plus";
}
const num = (s: string) => Number(s.replace(/[^0-9.]/g, "")) || 0;

export function RetirementWithdrawalCalculator() {
  const [debt, setDebt] = useState("");
  const [account, setAccount] = useState<AccountType>("employer");
  const [age, setAge] = useState("over");
  const [fed, setFed] = useState("0.12");
  const [state, setState] = useState("");
  const [years, setYears] = useState("10");
  const [growth, setGrowth] = useState("5");
  const completedHash = useRef("");

  useEffect(() => {
    trackToolEvent("calculator_viewed", { tool: TOOL });
  }, []);

  const debtNum = parseMoney(debt);
  const output = useMemo(
    () =>
      debtNum > 0
        ? calculateWithdrawalCost({
            debtToPay: debtNum,
            accountType: account,
            under59Half: age === "under",
            federalRate: Number(fed),
            stateRatePct: num(state),
            yearsOfGrowth: num(years),
            growthRatePct: num(growth),
          })
        : null,
    [debtNum, account, age, fed, state, years, growth],
  );
  const result = output && output.ok ? output : null;
  const blockingReason = output && !output.ok ? output.reason : null;

  useEffect(() => {
    if (!result) return;
    const hash = `${amountBand(debtNum)}|${age}|${fed}|${account}`;
    if (hash === completedHash.current) return;
    const t = setTimeout(() => {
      completedHash.current = hash;
      trackToolEvent("calculation_completed", { tool: TOOL, amount_band: amountBand(debtNum), under_59_half: age === "under", account });
    }, 900);
    return () => clearTimeout(t);
  }, [result, debtNum, age, fed, account]);

  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-border bg-card p-5 sm:p-6">
        <h2 className="!m-0 mb-3 font-display text-lg text-foreground">The withdrawal</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <ToolField id="rw-debt" label="Debt you want to pay off" prefix="$" value={debt} onChange={(e) => setDebt(e.target.value)} placeholder="10,000" size="lg" required />
            <p className="mt-1.5 text-xs text-muted-foreground">The amount you'd need in hand after taxes.</p>
          </div>
          <ToolSelect id="rw-account" label="Where the money would come from" value={account} onChange={(e) => setAccount(e.target.value as AccountType)} options={ACCOUNT_OPTIONS} />
          <ToolSelect
            id="rw-age"
            label="Your age"
            value={age}
            onChange={(e) => {
              setAge(e.target.value);
              trackToolEvent("tool_option_changed", { tool: TOOL, option: "age", value: e.target.value });
            }}
            options={AGE_OPTIONS}
          />
          <ToolSelect id="rw-fed" label="Your federal tax bracket" value={fed} onChange={(e) => setFed(e.target.value)} options={FEDERAL_BRACKET_OPTIONS} />
          <div>
            <ToolField id="rw-state" label="State income tax rate" suffix="%" value={state} onChange={(e) => setState(e.target.value)} placeholder="0" />
            <p className="mt-1.5 text-xs text-muted-foreground">Some states don't tax retirement income. Leave blank if yours doesn't.</p>
          </div>
        </div>

        <div className="mt-6 border-t border-border pt-5">
          <h2 className="!m-0 font-display text-lg text-foreground">Growth you'd give up (optional)</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <ToolField id="rw-years" label="Years the money could have stayed invested" value={years} onChange={(e) => setYears(e.target.value)} placeholder="10" />
            <ToolField id="rw-growth" label="Yearly growth rate" suffix="%" value={growth} onChange={(e) => setGrowth(e.target.value)} placeholder="5" />
          </div>
        </div>

        {blockingReason && (
          <div className="mt-4">
            <NoticeBox tone="amber">{blockingReason}</NoticeBox>
          </div>
        )}
      </div>

      <ResultsWithConsultation
        form={<InlineConsultationCard toolName={TOOL} source="retirement_withdrawal_calculator" />}
        report={
          <>
            <div aria-live="polite" className="sr-only">
              {result
                ? `You would need to withdraw about ${fmtUSD(result.grossWithdrawal)}. Taxes and penalties: ${fmtUSD(result.totalCost)}.`
                : blockingReason ?? "Still needed: the debt you want to pay off."}
            </div>

            {!result ? (
              <div className="rounded-3xl border border-dashed border-border bg-card/60 p-8 text-center">
                <Sparkles className="mx-auto h-8 w-8 text-primary/50" aria-hidden="true" />
                <p className="mt-3 font-display text-lg text-foreground">Your withdrawal cost appears here</p>
                <p className="mt-1.5 text-sm font-medium text-foreground">{blockingReason ?? "Still needed: the debt you want to pay off."}</p>
                <p className="mt-1.5 text-sm text-muted-foreground">Results update as you type. Nothing is saved or submitted.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <HeroStat
                  eyebrow="Taxes and penalties"
                  value={fmtUSD(result.totalCost)}
                  sub={`to pay ${fmtUSD(debtNum)} of debt, you'd take out about ${fmtUSD(result.grossWithdrawal)}`}
                  tone={result.totalCost > 0 ? "destructive" : "success"}
                />
                <p className="rounded-2xl border border-border bg-card p-4 text-sm leading-relaxed text-muted-foreground">
                  Every $1 of debt paid this way uses about ${result.costPerDollar.toFixed(2)} of your retirement savings.
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <StatCard label="Federal tax" value={fmtUSD(result.federalTax)} />
                  <StatCard label="State tax" value={fmtUSD(result.stateTax)} />
                  <StatCard label="10% early withdrawal tax" value={fmtUSD(result.earlyPenalty)} sub={age === "under" ? "under 59½" : "not due at your age"} />
                  <StatCard label="Growth given up" value={fmtUSD(result.lostGrowth)} sub={`over ${num(years)} years at ${num(growth)}%`} tone="primary" />
                </div>

                {result.withheldUpFront !== null && result.withheldUpFront > 0 && (
                  <NoticeBox tone="neutral">
                    A workplace plan must hold back 20% ({fmtUSD(result.withheldUpFront)}) for federal tax when it pays you. That's a prepayment, not the final bill, so you may owe more or get some back at tax time.
                  </NoticeBox>
                )}

                <div className="rounded-3xl border border-border bg-card p-5 sm:p-6">
                  <h3 className="!mt-0 font-display text-lg text-foreground">Where the withdrawal goes</h3>
                  <CostBars
                    ariaLabel="Withdrawal split into debt paid and taxes"
                    items={[
                      { label: "Taken out", value: result.grossWithdrawal, tone: "muted" },
                      { label: "Pays the debt", value: debtNum, tone: "success" },
                      { label: "Taxes and penalties", value: result.totalCost, tone: "destructive" },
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
                    Before you touch your savings,{" "}
                    <Link
                      href="/get-help"
                      onClick={() => trackToolEvent("cta_clicked", { tool: TOOL, cta: "get_help" })}
                      className="font-semibold text-primary underline-offset-2 hover:underline"
                    >
                      ask our team about other ways to handle the debt →
                    </Link>
                  </p>
                </div>

                <ToolReportActions
                  data={{
                    toolSlug: TOOL,
                    title: "Retirement Withdrawal Cost Estimate",
                    generatedLabel: reportDateLabel(),
                    snapshot: [
                      { label: "Debt to pay off", value: fmtUSD(debtNum) },
                      { label: "Federal bracket", value: `${Math.round(Number(fed) * 100)}%` },
                      { label: "Age", value: age === "under" ? "Under 59½" : "59½ or older" },
                    ],
                    results: [
                      { label: "Amount to withdraw", value: fmtUSD(result.grossWithdrawal) },
                      { label: "Taxes and penalties", value: fmtUSD(result.totalCost) },
                      { label: "Growth given up", value: fmtUSD(result.lostGrowth) },
                    ],
                    assumptions: result.notes,
                    nextSteps: [
                      "Compare this cost with other ways to handle the debt.",
                      "Ask a tax professional before taking a large withdrawal.",
                      "Talk to our team for free about your debt options.",
                    ],
                    methodology: [
                      "Amount to withdraw = debt ÷ (1 − federal rate − state rate − 10% if under 59½).",
                      "Taxable distributions are income in the year received; before 59½ a 10% additional tax may apply (IRS).",
                      "Growth given up = amount withdrawn × ((1 + growth rate)^years − 1), for illustration only.",
                    ],
                    extraNote: "Educational estimate only, not tax advice. Roth accounts are not covered.",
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
