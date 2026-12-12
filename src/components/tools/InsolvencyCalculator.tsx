// src/components/tools/InsolvencyCalculator.tsx
//
// Canceled-Debt Insolvency Calculator (1099-C / Form 982). Client
// component on the shared Financial Tools platform. Live computation,
// field groups that mirror the IRS Insolvency Worksheet (Pub 4681),
// optional illustrative federal tax estimate, and the platform
// report + inline consultation rail. Reuses ToolField, ToolSelect,
// StatCard, CostBars, HeroStat, NoticeBox, shared parsers and analytics.
// Analytics send bands only — never dollar amounts (privacy standard §15).

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import {
  calculateInsolvency,
  ASSET_FIELDS,
  LIABILITY_FIELDS,
  FEDERAL_RATE_OPTIONS,
} from "@/lib/calculators/insolvency";
import type {
  AssetKey,
  InsolvencyInputs,
  InsolvencyResult,
  LiabilityKey,
} from "@/lib/calculators/insolvency";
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

const TOOL = "insolvency";

const LIABILITY_PLACEHOLDERS: Record<LiabilityKey, string> = {
  creditCards: "18,500",
  mortgages: "0",
  autoLoans: "9,200",
  medical: "1,400",
  studentLoans: "0",
  pastDueBills: "0",
  incomeTaxes: "0",
  judgments: "0",
  businessDebts: "0",
  investmentDebt: "0",
  otherLiabilities: "0",
};

const ASSET_PLACEHOLDERS: Record<AssetKey, string> = {
  cash: "1,200",
  realEstate: "0",
  vehicles: "7,500",
  retirement: "4,000",
  investments: "0",
  lifeInsurance: "0",
  personalProperty: "2,500",
  otherAssets: "0",
};

function emptyStrings<K extends string>(keys: readonly { key: K }[]): Record<K, string> {
  return Object.fromEntries(keys.map((k) => [k.key, ""])) as Record<K, string>;
}

function parseAll<K extends string>(rec: Record<K, string>): Record<K, number> {
  return Object.fromEntries(
    Object.entries(rec).map(([k, v]) => [k, parseMoney(v as string)]),
  ) as Record<K, number>;
}

/** Coarse size band for analytics — never the dollar figure itself. */
function amountBand(n: number): string {
  if (n < 600) return "under_600";
  if (n < 5000) return "600_5k";
  if (n < 20000) return "5k_20k";
  if (n < 50000) return "20k_50k";
  return "50k_plus";
}

export function InsolvencyCalculator() {
  const [canceled, setCanceled] = useState("");
  const [liabilities, setLiabilities] = useState<Record<LiabilityKey, string>>(
    () => emptyStrings(LIABILITY_FIELDS),
  );
  const [assets, setAssets] = useState<Record<AssetKey, string>>(() =>
    emptyStrings(ASSET_FIELDS),
  );
  const [rate, setRate] = useState("");

  const completedHash = useRef("");

  useEffect(() => {
    trackToolEvent("calculator_viewed", { tool: TOOL });
  }, []);

  const inputs: InsolvencyInputs = useMemo(
    () => ({
      canceledDebt: parseMoney(canceled),
      liabilities: parseAll(liabilities),
      assets: parseAll(assets),
      marginalRate: rate ? Number(rate) : null,
    }),
    [canceled, liabilities, assets, rate],
  );

  const totalLiabilitiesEntered = Object.values(inputs.liabilities).reduce(
    (s, v) => s + v,
    0,
  );
  const readyToCompute = inputs.canceledDebt > 0 && totalLiabilitiesEntered > 0;

  const output = useMemo(
    () => (readyToCompute ? calculateInsolvency(inputs) : null),
    [readyToCompute, inputs],
  );
  const result: InsolvencyResult | null = output && output.ok ? output : null;
  const blockingReason = output && !output.ok ? output.reason : null;

  const stillNeeded: string[] = [];
  if (!(inputs.canceledDebt > 0)) stillNeeded.push("the amount of debt canceled");
  if (!(totalLiabilitiesEntered > 0)) stillNeeded.push("your debts before the cancellation");

  // calculation_completed — debounced, bands only.
  useEffect(() => {
    if (!result) return;
    const hash = `${result.status}|${amountBand(result.canceledDebt)}|${rate}`;
    if (hash === completedHash.current) return;
    const t = setTimeout(() => {
      completedHash.current = hash;
      trackToolEvent("calculation_completed", {
        tool: TOOL,
        status: result.status,
        canceled_band: amountBand(result.canceledDebt),
        has_tax_estimate: rate !== "",
      });
    }, 900);
    return () => clearTimeout(t);
  }, [result, rate]);

  function onRateChange(next: string) {
    setRate(next);
    trackToolEvent("tool_option_changed", {
      tool: TOOL,
      option: "marginal_rate",
      value: next || "skip",
    });
  }

  const heroTone =
    result?.status === "fully-excluded"
      ? "success"
      : result?.status === "not-insolvent"
        ? "destructive"
        : "primary";

  return (
    <div className="space-y-8">
      {/* ══════════════ Inputs ══════════════ */}
      <div>
        <div className="rounded-3xl border border-border bg-card p-5 sm:p-6">
          {/* Canceled debt */}
          <h2 className="!m-0 mb-3 font-display text-lg text-foreground">
            The canceled debt
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <ToolField
                id="ins-canceled"
                label="Amount of debt canceled"
                prefix="$"
                value={canceled}
                onChange={(e) => setCanceled(e.target.value)}
                placeholder="6,000"
                size="lg"
                required
              />
              <p className="mt-1.5 text-xs text-muted-foreground">
                Box 2 of your Form 1099-C, or the balance minus what you paid
                to settle it.
              </p>
            </div>
            <div>
              <ToolSelect
                id="ins-rate"
                label="Your federal tax bracket (optional)"
                value={rate}
                onChange={(e) => onRateChange(e.target.value)}
                options={FEDERAL_RATE_OPTIONS}
              />
              <p className="mt-1.5 text-xs text-muted-foreground">
                Only used to illustrate the tax — leave it on skip if you're
                not sure.
              </p>
            </div>
          </div>

          {/* Liabilities */}
          <div className="mt-6 border-t border-border pt-5">
            <h2 className="!m-0 font-display text-lg text-foreground">
              Everything you owed right before the cancellation
            </h2>
            <p className="mb-3 mt-1 text-sm text-muted-foreground">
              Include the full balance of the debt that was canceled — not just
              the forgiven part.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {LIABILITY_FIELDS.map((f) => (
                <div key={f.key}>
                  <ToolField
                    id={`ins-l-${f.key}`}
                    label={f.label}
                    prefix="$"
                    value={liabilities[f.key]}
                    onChange={(e) =>
                      setLiabilities((prev) => ({ ...prev, [f.key]: e.target.value }))
                    }
                    placeholder={LIABILITY_PLACEHOLDERS[f.key]}
                  />
                  <p className="mt-1.5 text-xs text-muted-foreground">{f.help}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Assets */}
          <div className="mt-6 border-t border-border pt-5">
            <h2 className="!m-0 font-display text-lg text-foreground">
              What everything you owned was worth
            </h2>
            <p className="mb-3 mt-1 text-sm text-muted-foreground">
              Fair market value on that same date — what it would have sold
              for, not what you paid or what you still owe on it.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {ASSET_FIELDS.map((f) => (
                <div key={f.key}>
                  <ToolField
                    id={`ins-a-${f.key}`}
                    label={f.label}
                    prefix="$"
                    value={assets[f.key]}
                    onChange={(e) =>
                      setAssets((prev) => ({ ...prev, [f.key]: e.target.value }))
                    }
                    placeholder={ASSET_PLACEHOLDERS[f.key]}
                  />
                  <p className="mt-1.5 text-xs text-muted-foreground">{f.help}</p>
                </div>
              ))}
            </div>
          </div>

          {blockingReason && (
            <div className="mt-4">
              <NoticeBox tone="amber">{blockingReason}</NoticeBox>
            </div>
          )}
        </div>
      </div>

      {/* ══════════════ Results + sticky consultation rail ══════════════ */}
      <ResultsWithConsultation
        form={
          <InlineConsultationCard
            toolName={TOOL}
            source="insolvency_calculator"
          />
        }
        report={
          <>
            <div aria-live="polite" className="sr-only">
              {result
                ? `${result.statusLabel}. Possibly excluded: ${fmtUSD(result.excludedAmount)}. Possibly taxable: ${fmtUSD(result.taxableAmount)}.`
                : blockingReason ??
                  (stillNeeded.length
                    ? `Still needed: ${stillNeeded.join(" and ")}.`
                    : "Enter the canceled amount and your debts to check insolvency.")}
            </div>

            {!result ? (
              <div className="rounded-3xl border border-dashed border-border bg-card/60 p-8 text-center">
                <Sparkles className="mx-auto h-8 w-8 text-primary/50" aria-hidden="true" />
                <p className="mt-3 font-display text-lg text-foreground">
                  Your insolvency check appears here
                </p>
                {stillNeeded.length > 0 || blockingReason ? (
                  <p className="mt-1.5 text-sm font-medium text-foreground">
                    {blockingReason ?? `Still needed: ${stillNeeded.join(" and ")}.`}
                  </p>
                ) : null}
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Results update automatically as you type — no submit button.
                  Nothing is saved or submitted.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <HeroStat
                  eyebrow={result.statusLabel}
                  value={fmtUSD(result.taxableAmount)}
                  sub={`of ${fmtUSD(result.canceledDebt)} canceled may still be taxable income`}
                  tone={heroTone}
                />

                <p className="rounded-2xl border border-border bg-card p-4 text-sm leading-relaxed text-muted-foreground">
                  {result.statusNote}
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <StatCard
                    label="Insolvent by"
                    value={fmtUSD(result.insolvencyAmount)}
                    sub="debts minus assets"
                    tone={result.insolvencyAmount > 0 ? "primary" : "default"}
                  />
                  <StatCard
                    label="May be excluded"
                    value={fmtUSD(result.excludedAmount)}
                    sub="Form 982, line 2"
                    tone={result.excludedAmount > 0 ? "success" : "default"}
                  />
                  <StatCard
                    label="Total debts"
                    value={fmtUSD(result.totalLiabilities)}
                    sub="worksheet line 15"
                  />
                  <StatCard
                    label="Total assets"
                    value={fmtUSD(result.totalAssets)}
                    sub="worksheet line 37"
                  />
                </div>

                {result.estimatedFederalTax !== null && (
                  <div className="rounded-2xl border border-border bg-card p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Illustrative federal tax
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      At a {Math.round(Number(rate) * 100)}% rate, the taxable{" "}
                      {fmtUSD(result.taxableAmount)} would add about{" "}
                      <strong className="text-foreground">
                        {fmtUSD(result.estimatedFederalTax)}
                      </strong>{" "}
                      in federal tax
                      {result.estimatedTaxAvoided && result.estimatedTaxAvoided > 0 ? (
                        <>
                          , and the exclusion would avoid about{" "}
                          <strong className="text-success">
                            {fmtUSD(result.estimatedTaxAvoided)}
                          </strong>
                        </>
                      ) : null}
                      .
                    </p>
                  </div>
                )}

                <div className="rounded-3xl border border-border bg-card p-5 sm:p-6">
                  <h3 className="!mt-0 font-display text-lg text-foreground">
                    How the canceled debt splits
                  </h3>
                  <p className="mb-4 mt-1 text-sm text-muted-foreground">
                    The exclusion can never be more than the amount you were
                    insolvent by.
                  </p>
                  <CostBars
                    ariaLabel="Canceled debt split into the part that may be excluded and the part that may be taxable"
                    items={[
                      { label: "Canceled debt", value: result.canceledDebt, tone: "muted" },
                      { label: "May be excluded (insolvency)", value: result.excludedAmount, tone: "success" },
                      { label: "May be taxable", value: result.taxableAmount, tone: "destructive" },
                    ]}
                  />
                </div>

                {result.belowFormThreshold && (
                  <NoticeBox tone="neutral">
                    Under $600 canceled, your creditor may not send a Form 1099-C
                    — but the amount is still reportable income unless an
                    exclusion applies.
                  </NoticeBox>
                )}

                <div className="space-y-2 rounded-2xl border border-border bg-card p-4 text-sm leading-relaxed">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Good to know (educational)
                  </p>
                  <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
                    {result.notes.map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                  </ul>
                  <p className="text-muted-foreground">
                    Still deciding whether to settle?{" "}
                    <Link
                      href="/debt-settlement-calculator"
                      onClick={() =>
                        trackToolEvent("cta_clicked", { tool: TOOL, cta: "settlement_calculator" })
                      }
                      className="font-semibold text-primary underline-offset-2 hover:underline"
                    >
                      Estimate settlement savings first →
                    </Link>
                  </p>
                </div>

                <ToolReportActions
                  data={{
                    toolSlug: TOOL,
                    title: "Canceled Debt Insolvency Check",
                    generatedLabel: reportDateLabel(),
                    snapshot: [
                      { label: "Debt canceled", value: fmtUSD(result.canceledDebt) },
                      { label: "Total debts before cancellation", value: fmtUSD(result.totalLiabilities) },
                      { label: "Total assets (fair market value)", value: fmtUSD(result.totalAssets) },
                    ],
                    results: [
                      { label: "Insolvent by", value: fmtUSD(result.insolvencyAmount), hint: result.statusLabel },
                      { label: "May be excluded (Form 982)", value: fmtUSD(result.excludedAmount) },
                      { label: "May be taxable", value: fmtUSD(result.taxableAmount) },
                      ...(result.estimatedFederalTax !== null
                        ? [
                            {
                              label: "Illustrative federal tax",
                              value: fmtUSD(result.estimatedFederalTax),
                              hint: `at a ${Math.round(Number(rate) * 100)}% marginal rate`,
                            },
                          ]
                        : []),
                    ],
                    assumptions: result.notes,
                    nextSteps: [
                      "Keep records of what each asset was worth on the cancellation date.",
                      "Give these numbers to your tax preparer along with Form 1099-C.",
                      "If any of the debt is excluded, the return needs Form 982.",
                    ],
                    methodology: [
                      "Insolvency = total liabilities − fair market value of total assets, both immediately before the cancellation (IRS Publication 4681 Insolvency Worksheet).",
                      "Excluded amount = the smaller of the canceled debt or the insolvency amount; the rest is generally taxable.",
                    ],
                    extraNote:
                      "Educational estimate only — not tax advice. Confirm with a tax professional before filing.",
                  }}
                />

                <details className="rounded-2xl border border-border bg-card p-4 text-sm">
                  <summary className="cursor-pointer font-medium text-foreground">
                    How this is calculated
                  </summary>
                  <ul className="mt-3 list-disc space-y-1.5 pl-5 text-muted-foreground">
                    <li>
                      Insolvency amount = total debts − fair market value of
                      total assets, both measured immediately before the
                      cancellation. If that's zero or less, you weren't
                      insolvent.
                    </li>
                    <li>
                      Excluded amount = the smaller of the canceled debt or the
                      insolvency amount. Anything above it is generally taxable.
                    </li>
                    <li>
                      Each input group maps to lines of the IRS Insolvency
                      Worksheet in Publication 4681 (debts: lines 1–14, assets:
                      lines 16–36).
                    </li>
                    <li>
                      The tax figure applies one marginal rate you chose, for
                      illustration only. It ignores state tax and bracket
                      spill-over.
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
