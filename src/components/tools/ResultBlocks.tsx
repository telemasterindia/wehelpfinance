// src/components/tools/ResultBlocks.tsx
//
// Shared result-panel primitives — platform improvement shipped with
// Sprint 3 (standards §1.4 extend-don't-modify; spec recommendation
// R4, rule-of-three satisfied). Sprint 1–2 components are NOT
// refactored; these exist so Sprint 3+ never re-implements them.
//
//   HeroStat  — the headline card at the top of every results panel.
//   NoticeBox — amber / red / neutral inline notices.
//   SoftCTA   — the platform CTA pair (Call now + Get free help)
//               with analytics built in, per CRO standards §12.

"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Phone, ArrowRight, AlertTriangle, Info } from "lucide-react";
import { trackToolEvent, trackPhoneClick } from "@/lib/calculators/track";
import { buildHelpHref } from "@/lib/leads/sourceContext";
import type { Category } from "@/components/LeadForm";

// ─── HeroStat ─────────────────────────────────────────────────────────────────

export function HeroStat({
  eyebrow,
  value,
  sub,
  tone = "primary",
}: {
  eyebrow: string;
  value: string;
  sub?: string;
  tone?: "primary" | "success" | "destructive";
}) {
  const frame =
    tone === "success"
      ? "border-success/30 bg-success/10"
      : tone === "destructive"
        ? "border-destructive/30 bg-destructive/10"
        : "border-primary/25 bg-primary-soft/30";
  const eyebrowColor =
    tone === "success"
      ? "text-success"
      : tone === "destructive"
        ? "text-destructive"
        : "text-primary";

  return (
    <div className={`rounded-3xl border p-5 ${frame}`}>
      <p className={`text-xs font-semibold uppercase tracking-wider ${eyebrowColor}`}>
        {eyebrow}
      </p>
      <p className="mt-1 font-display text-3xl font-semibold text-foreground">{value}</p>
      {sub && <p className="mt-0.5 text-sm text-muted-foreground">{sub}</p>}
    </div>
  );
}

// ─── NoticeBox ────────────────────────────────────────────────────────────────

export function NoticeBox({
  tone = "amber",
  role,
  children,
}: {
  tone?: "amber" | "red" | "neutral";
  /** pass "alert" for blocking-error semantics; omit for advisory notes */
  role?: "alert";
  children: ReactNode;
}) {
  const frame =
    tone === "red"
      ? "border-destructive/40 bg-destructive/10"
      : tone === "neutral"
        ? "border-border bg-card"
        : "border-gold/40 bg-gold/10";
  const iconColor = tone === "red" ? "text-destructive" : tone === "neutral" ? "text-primary" : "text-gold";
  const IconCmp = tone === "neutral" ? Info : AlertTriangle;

  return (
    <p
      role={role}
      className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-sm text-foreground ${frame}`}
    >
      <IconCmp className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

// ─── SoftCTA ──────────────────────────────────────────────────────────────────
//
// REMEDIATION SPRINT A (item 8): every calculator's "Get free help" CTA
// previously pointed at a hardcoded, context-free "/get-help", which
// reset the LeadForm to its first "what do you need help with?" step
// regardless of which tool the visitor just used. `helpHref` is now
// DERIVED from `source` (already passed by every call site for
// analytics) plus an optional `category` — centralized here so every
// calculator gets the fix without touching its own href string. No
// financial values, credit scores, or contact details are ever put in
// the URL — only the existing analytics `source` slug and, when the
// tool's subject matter unambiguously matches an existing LeadForm
// category, that category. An explicit `helpHref` prop still overrides
// this when a caller genuinely needs something else.

export function SoftCTA({
  heading,
  body,
  tool,
  source,
  category,
  phoneHref = "tel:+17183604806",
  helpHref,
  helpLabel = "Get free help",
}: {
  heading: string;
  body: string;
  /** analytics tool slug, e.g. "dti" */
  tool: string;
  /** lead_form_started source, e.g. "dti_calculator" — also used to
   *  build the /get-help context link (see src/lib/leads/sourceContext.ts) */
  source: string;
  /** Only pass this when the tool's subject matter unambiguously maps to
   *  an existing LeadForm category. Omit rather than guess. */
  category?: Category;
  phoneHref?: string;
  helpHref?: string;
  helpLabel?: string;
}) {
  const resolvedHelpHref = helpHref ?? buildHelpHref(source, category);
  return (
    <div className="rounded-3xl border border-border bg-card p-5">
      <p className="font-display text-lg text-foreground">{heading}</p>
      <p className="mt-1 text-sm text-muted-foreground">{body}</p>
      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <a
          href={phoneHref}
          onClick={() => trackPhoneClick("content", { page_type: "calculator", source_tool: tool, service: category })}
          className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full border border-primary bg-background px-5 text-sm font-semibold text-primary transition hover:bg-primary-soft focus:outline-none focus:ring-2 focus:ring-primary/30"
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          Call now
        </a>
        <Link
          href={resolvedHelpHref}
          onClick={() => {
            trackToolEvent("cta_clicked", { tool, cta: "get_free_help" });
            trackToolEvent("lead_form_started", { source });
          }}
          className="btn-cta flex-1 !min-h-[48px] text-sm"
        >
          {helpLabel}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
