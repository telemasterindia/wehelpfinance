// src/components/tools/ProtectedBenefitsCalculator.tsx
//
// Protected Benefits Calculator (31 CFR Part 212). Shows how much of a
// bank balance the bank must leave available when a private creditor's
// garnishment order arrives and federal benefits are direct-deposited.
// Analytics send bands only — never dollar amounts.

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import {
  calculateProtectedBenefits,
  BENEFIT_FIELDS,
  DEBT_TYPE_OPTIONS,
} from "@/lib/calculators/protectedBenefits";
import type { BenefitKey, DebtType } from "@/lib/calculators/protectedBenefits";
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

const TOOL = "protected_benefits";

const PLACEHOLDERS: Record<BenefitKey, string> = {
  socialSecurity: "1,650",
  ssi: "0",
  va: "0",
  federalRetirement: "0",
  railroad: "0",
};

const DEPOSIT_OPTIONS = [
  { value: "2", label: "2 payments (most people)" },
  { value: "1", label: "1 payment (benefits just started)" },
  { value: "3", label: "3 payments (an early payment landed in the window)" },
];

const DIRECT_DEPOSIT_OPTIONS = [
  { value: "yes", label: "Yes, by direct deposit" },
  { value: "no", label: "No, I get a paper check or deposit it myself" },
];

function balanceBand(n: number): string {
  if (n < 1000) return "under_1k";
  if (n < 5000) return "1k_5k";
  if (n < 15000) return "5k_15k";
  return "15k_plus";
}

export function ProtectedBenefitsCalculator() {
  const [balance, setBalance] = useState("");
  const [benefits, setBenefits] = useState<Record<BenefitKey, string>>({
    socialSecurity: "",
    ssi: "",
    va: "",
    federalRetirement: "",
    railroad: "",
  });
  const [deposits, setDeposits] = useState("2");
  const [direct, setDirect] = useState("yes");
  const [debtType, setDebtType] = useState<DebtType>("private");
  const completedHash = useRef("");

  useEffect(() => {
    trackToolEvent("calculator_viewed", { tool: TOOL });
  }, []);

  const parsedBenefits = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(benefits).map(([k, v]) => [k, parseMoney(v)]),
      ) as Record<BenefitKey, number>,
    [benefits],
  );
  const monthly = Object.values(parsedBenefits).reduce((s, v) => s + v, 0);
  const balanceNum = parseMoney(balance);
  const ready = monthly > 0 && balance.trim() !== "";

  const output = useMemo(
    () =>
      ready
        ? calculateProtectedBenefits({
            balance: balanceNum,
            benefits: parsedBenefits,
            depositsInLookback: Number(deposits),
            directDeposit: direct === "yes",
            debtType,
          })
        : null,
    [ready, balanceNum, parsedBenefits, deposits, direct, debtType],
  );
  const result = output && output.ok ? output : null;
  const blockingReason = output && !output.ok ? output.reason : null;

  const stillNeeded: string[] = [];
  if (!(monthly > 0)) stillNeeded.push("your monthly federal benefits");
  if (balance.trim() === "") stillNeeded.push("your account balance");

  useEffect(() => {
    if (!result) return;
    const hash = `${result.status}|${balanceBand(result.balance)}|${debtType}`;
    if (hash === completedHash.current) return;
    const t = setTimeout(() => {
      completedHash.current = hash;
      trackToolEvent("calculation_completed", {
        tool: TOOL,
        status: result.status,
        balance_band: balanceBand(result.balance),
        debt_type: debtType,
      });
    }, 900);
    return () => clearTimeout(t);
  }, [result, debtType]);

  const heroTone =
    result?.status === "fully-protected"
      ? "success"
      : result?.status === "not-automatic"
        ? "destructive"
        : "primary";

  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-border bg-card p-5 sm:p-6">
        <h2 className="!m-0 mb-3 font-display text-lg text-foreground">Your bank account</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <ToolField
              id="pb-balance"
              label="Balance in the account today"
              prefix="$"
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
              placeholder="4,200"
              size="lg"
              required
            />
            <p className="mt-1.5 text-xs text-muted-foreground">
              The account your benefits are paid into.
            </p>
          </div>
          <div>
            <ToolSelect
              id="pb-direct"
              label="Are your benefits paid by direct deposit?"
              value={direct}
              onChange={(e) => {
                setDirect(e.target.value);
                trackToolEvent("tool_option_changed", { tool: TOOL, option: "direct_deposit", value: e.target.value });
              }}
              options={DIRECT_DEPOSIT_OPTIONS}
            />
          </div>
          <div className="sm:col-span-2">
            <ToolSelect
              id="pb-debt"
              label="What kind of debt is the collector trying to collect?"
              value={debtType}
              onChange={(e) => {
                setDebtType(e.target.value as DebtType);
                trackToolEvent("tool_option_changed", { tool: TOOL, option: "debt_type", value: e.target.value });
              }}
              options={DEBT_TYPE_OPTIONS}
            />
          </div>
        </div>

        <div className="mt-6 border-t border-border pt-5">
          <h2 className="!m-0 font-display text-lg text-foreground">Federal benefits you receive</h2>
          <p className="mb-3 mt-1 text-sm text-muted-foreground">
            Enter the monthly amount that lands in this account. Leave the rest blank.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {BENEFIT_FIELDS.map((f) => (
              <div key={f.key}>
                <ToolField
                  id={`pb-${f.key}`}
                  label={f.label}
                  prefix="$"
                  value={benefits[f.key]}
                  onChange={(e) => setBenefits((prev) => ({ ...prev, [f.key]: e.target.value }))}
                  placeholder={PLACEHOLDERS[f.key]}
                />
                <p className="mt-1.5 text-xs text-muted-foreground">{f.help}</p>
              </div>
            ))}
            <div>
              <ToolSelect
                id="pb-deposits"
                label="Payments that landed in the last 2 months"
                value={deposits}
                onChange={(e) => setDeposits(e.target.value)}
                options={DEPOSIT_OPTIONS}
              />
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
        form={<InlineConsultationCard toolName={TOOL} source="protected_benefits_calculator" />}
        report={
          <>
            <div aria-live="polite" className="sr-only">
              {result
                ? `${result.statusLabel}. Protected: ${fmtUSD(result.protectedAmount)}. May be at risk: ${fmtUSD(result.atRiskAmount)}.`
                : blockingReason ??
                  (stillNeeded.length ? `Still needed: ${stillNeeded.join(" and ")}.` : "")}
            </div>

            {!result ? (
              <div className="rounded-3xl border border-dashed border-border bg-card/60 p-8 text-center">
                <Sparkles className="mx-auto h-8 w-8 text-primary/50" aria-hidden="true" />
                <p className="mt-3 font-display text-lg text-foreground">Your protected amount appears here</p>
                {stillNeeded.length > 0 || blockingReason ? (
                  <p className="mt-1.5 text-sm font-medium text-foreground">
                    {blockingReason ?? `Still needed: ${stillNeeded.join(" and ")}.`}
                  </p>
                ) : null}
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Results update as you type. Nothing is saved or submitted.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <HeroStat
                  eyebrow={result.statusLabel}
                  value={fmtUSD(result.protectedAmount)}
                  sub={`of your ${fmtUSD(result.balance)} balance is automatically protected`}
                  tone={heroTone}
                />
                <p className="rounded-2xl border border-border bg-card p-4 text-sm leading-relaxed text-muted-foreground">
                  {result.statusNote}
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <StatCard label="Protected" value={fmtUSD(result.protectedAmount)} sub="bank must leave it available" tone="success" />
                  <StatCard label="May be at risk" value={fmtUSD(result.atRiskAmount)} sub="could be frozen" tone={result.atRiskAmount > 0 ? "primary" : "default"} />
                  <StatCard label="Monthly benefits" value={fmtUSD(result.monthlyBenefits)} sub="you entered" />
                  <StatCard label="Two-month total" value={fmtUSD(result.lookbackDeposits)} sub="the protection limit" />
                </div>

                {result.status !== "not-automatic" && (
                  <div className="rounded-3xl border border-border bg-card p-5 sm:p-6">
                    <h3 className="!mt-0 font-display text-lg text-foreground">How your balance splits</h3>
                    <p className="mb-4 mt-1 text-sm text-muted-foreground">
                      The bank protects the smaller of your balance or two months of benefits.
                    </p>
                    <CostBars
                      ariaLabel="Account balance split into the protected part and the part that may be at risk"
                      items={[
                        { label: "Balance", value: result.balance, tone: "muted" },
                        { label: "Protected", value: result.protectedAmount, tone: "success" },
                        { label: "May be at risk", value: result.atRiskAmount, tone: "destructive" },
                      ]}
                    />
                  </div>
                )}

                <div className="space-y-2 rounded-2xl border border-border bg-card p-4 text-sm leading-relaxed">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Good to know</p>
                  <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
                    {result.notes.map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                  </ul>
                  <p className="text-muted-foreground">
                    Getting calls about this debt?{" "}
                    <Link
                      href="/get-help"
                      onClick={() => trackToolEvent("cta_clicked", { tool: TOOL, cta: "get_help" })}
                      className="font-semibold text-primary underline-offset-2 hover:underline"
                    >
                      Talk to our team for free →
                    </Link>
                  </p>
                </div>

                <ToolReportActions
                  data={{
                    toolSlug: TOOL,
                    title: "Protected Benefits Check",
                    generatedLabel: reportDateLabel(),
                    snapshot: [
                      { label: "Account balance", value: fmtUSD(result.balance) },
                      { label: "Monthly federal benefits", value: fmtUSD(result.monthlyBenefits) },
                    ],
                    results: [
                      { label: "Automatically protected", value: fmtUSD(result.protectedAmount), hint: result.statusLabel },
                      { label: "May be at risk", value: fmtUSD(result.atRiskAmount) },
                    ],
                    assumptions: result.notes,
                    nextSteps: [
                      "Keep benefit money in its own account if you can.",
                      "If an account is frozen, read the notice from your bank right away.",
                      "Talk to our team for free about the debt itself.",
                    ],
                    methodology: [
                      "Protected amount = the smaller of the benefit payments direct-deposited in the two-month lookback period or the balance on the day the bank reviews the account (31 CFR 212.3).",
                      "Covered benefits: Social Security, SSI, VA, federal civil service retirement (OPM) and Railroad Retirement.",
                    ],
                    extraNote: "Educational estimate only, not legal advice. WeHelpFinance is not a law firm.",
                  }}
                />

                <details className="rounded-2xl border border-border bg-card p-4 text-sm">
                  <summary className="cursor-pointer font-medium text-foreground">How this is calculated</summary>
                  <ul className="mt-3 list-disc space-y-1.5 pl-5 text-muted-foreground">
                    <li>
                      When a bank gets a garnishment order, it looks back two months for federal benefits paid into the account by direct deposit.
                    </li>
                    <li>
                      It must leave the smaller of those deposits or your balance available to you. This tool multiplies your monthly benefits by the number of payments in that window.
                    </li>
                    <li>
                      Orders from the federal government or a state child support agency can follow different rules, so the tool doesn't count automatic protection for those.
                    </li>
                  </ul>
                </details>
              </div>
            )}
          </>
        }
      />
    </div>
  );
}
