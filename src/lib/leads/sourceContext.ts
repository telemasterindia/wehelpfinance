// src/lib/leads/sourceContext.ts
//
// Shared "which calculator/page sent this visitor to /get-help" context.
//
// Purpose: let a calculator's help CTA carry a safe, non-PII context
// identifier (the same `source` slug already used for GA4 event
// attribution at each call site) into the lead form, so the visitor
// doesn't have to re-select information the originating page already
// implies. Never carries financial values, contact details, or any
// other user-entered data — only a fixed, developer-defined slug.
//
// A `category` is only attached here when the calculator's subject
// matter maps cleanly onto an EXISTING LeadForm category (debt-relief /
// personal-loans / tax-relief). Tools that don't map cleanly (DTI,
// budget planner, financial health, mortgage refinance) intentionally
// have no `category` — the visitor picks their own on /get-help rather
// than being silently steered toward a guess. See MortgageRefinance's
// entry for the specific "no matching service" case (business decision
// documented there, not invented here).

import type { Category } from "@/components/LeadForm";

export interface LeadSourceContext {
  /** Human-readable "Continuing from: ___" label shown on /get-help. */
  label: string;
  /** Only set when the tool's subject matter unambiguously matches one
   *  of the LeadForm's existing categories. */
  category?: Category;
  /** Optional, honest clarifying note shown on /get-help — used when a
   *  tool doesn't have a matching service so the user isn't misled into
   *  thinking a matching specialist exists. */
  note?: string;
}

// Keys MUST match the `source` slug already passed to
// trackToolEvent("lead_form_started", { source }) at each calculator's
// CTA — one identifier, reused for both analytics and this context
// lookup, so nothing new has to be invented per tool.
export const LEAD_SOURCE_CONTEXT: Record<string, LeadSourceContext> = {
  personal_loan_calculator: {
    label: "Personal Loan Calculator",
    category: "personal-loans",
  },
  debt_settlement_calculator: {
    label: "Debt Settlement Calculator",
    category: "debt-relief",
  },
  debt_payoff_calculator: {
    label: "Debt Payoff Calculator",
    category: "debt-relief",
  },
  debt_freedom_planner: {
    label: "Debt Freedom Planner",
    category: "debt-relief",
  },
  debt_solutions_comparison: {
    label: "Debt Solutions Comparison",
    category: "debt-relief",
  },
  consumer_rights_wizard: {
    label: "Consumer Rights & Debt Options Wizard",
    category: "debt-relief",
  },
  dti_calculator: {
    label: "DTI Calculator",
    // No forced category — DTI is used for both mortgage-readiness and
    // general debt questions, and neither guess is safe to assume.
  },
  budget_planner_calculator: {
    label: "Budget Planner",
    // No forced category — a budget shortfall isn't necessarily a
    // debt-relief situation.
  },
  financial_health_calculator: {
    label: "Financial Health Score",
    // No forced category — deliberately general-purpose.
  },
  mortgage_refi_calculator: {
    label: "Mortgage Refinance Calculator",
    // BUSINESS DECISION (see audit F-07 / Sprint A item 9): WeHelpFinance's
    // current specialist network covers debt relief, personal loans, and
    // tax relief — NOT mortgage or refinance lending. No category is
    // attached here, and no mortgage category should be invented until
    // the business confirms a real mortgage/refinance partner exists.
    note: "WeHelpFinance doesn't currently connect consumers with mortgage or refinance specialists directly. If reducing other debt could help your refinance readiness, pick the closest option below — or call us to talk through it.",
  },
};

/** Only allow known, safe characters through into a URL/context lookup. */
export function sanitizeSourceSlug(raw: string | undefined | null): string | undefined {
  if (!raw) return undefined;
  return /^[a-z0-9_-]{1,60}$/.test(raw) ? raw : undefined;
}

export function isKnownCategory(value: unknown): value is Category {
  return (
    value === "debt-relief" ||
    value === "personal-loan" ||
    value === "personal-loans" ||
    value === "tax-relief"
  );
}

/**
 * Build a /get-help URL carrying only a safe source slug and (optionally)
 * a pre-selected category — never financial values, never contact info.
 */
export function buildHelpHref(source: string, category?: Category): string {
  const params = new URLSearchParams();
  params.set("source", source);
  if (category) params.set("category", category);
  return `/get-help?${params.toString()}`;
}
