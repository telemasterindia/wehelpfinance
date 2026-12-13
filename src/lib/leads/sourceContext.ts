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
  // Sprint B — copy for the always-visible InlineConsultationCard that
  // sits beside this calculator. Deliberately distinct per tool (never
  // generic copy/pasted) per the customer-POV audit in the Sprint B
  // report. Optional: only tools that actually render an inline card
  // set these.
  inlineHeading?: string;
  inlineDescription?: string;
  inlineCta?: string;
}

// Keys MUST match the `source` slug already passed to
// trackToolEvent("lead_form_started", { source }) at each calculator's
// CTA — one identifier, reused for both analytics and this context
// lookup, so nothing new has to be invented per tool.
export const LEAD_SOURCE_CONTEXT: Record<string, LeadSourceContext> = {
  personal_loan_calculator: {
    label: "Personal Loan Calculator",
    category: "personal-loans",
    inlineHeading: "Want to Explore Your Personal Loan Options?",
    inlineDescription: "Share your information and a specialist can discuss available options with you.",
    inlineCta: "Explore My Options",
  },
  debt_settlement_calculator: {
    label: "Debt Settlement Calculator",
    category: "debt-relief",
    inlineHeading: "See What Debt Options May Be Available",
    inlineDescription: "Share a few details and a specialist can discuss your situation and possible options with you.",
    inlineCta: "See My Options",
  },
  debt_payoff_calculator: {
    label: "Debt Payoff Calculator",
    category: "debt-relief",
    inlineHeading: "Want Help With Your Debt Payoff Plan?",
    inlineDescription: "Share a few details if you'd like to discuss your situation and possible repayment options with a specialist.",
    inlineCta: "Talk to a Specialist",
  },
  debt_freedom_planner: {
    label: "Debt Freedom Planner",
    category: "debt-relief",
    inlineHeading: "Want Help Creating a Path Out of Debt?",
    inlineDescription: "Share a few details if you'd like to discuss your situation and possible next steps.",
    inlineCta: "Discuss My Options",
  },
  debt_solutions_comparison: {
    label: "Debt Solutions Comparison",
    category: "debt-relief",
    inlineHeading: "Want Help Comparing Your Debt Options?",
    inlineDescription: "Share a few details and a specialist can help you understand the options relevant to your situation.",
    inlineCta: "Discuss My Options",
  },
  consumer_rights_wizard: {
    label: "Consumer Rights & Debt Options Wizard",
    category: "debt-relief",
    // Sprint D Phase 6: the Wizard was the one tool Sprint B left without
    // an inline card (it wasn't in that sprint's named 9). Copy below
    // mirrors the SoftCTA text it replaces.
    inlineHeading: "Want to Talk Through Your Situation?",
    inlineDescription: "Share a few details and a specialist can help you understand which options actually fit your situation — free, with no obligation.",
    inlineCta: "Discuss My Options",
  },
  dti_calculator: {
    label: "DTI Calculator",
    // No forced category — DTI is used for both mortgage-readiness and
    // general debt questions, and neither guess is safe to assume.
    inlineHeading: "Want Help Understanding Your Debt-to-Income Ratio?",
    inlineDescription: "Share a few details if you'd like to discuss what your numbers may mean for your financial options.",
    inlineCta: "Discuss My Options",
  },
  budget_planner_calculator: {
    label: "Budget Planner",
    // No forced category — a budget shortfall isn't necessarily a
    // debt-relief situation.
    inlineHeading: "Want Help With Your Financial Plan?",
    inlineDescription: "Share a few details if you'd like to discuss your budget and possible next steps with a specialist.",
    inlineCta: "Get My Options",
  },
  financial_health_calculator: {
    label: "Financial Health Score",
    // No forced category — deliberately general-purpose.
    inlineHeading: "Want to Improve Your Financial Position?",
    inlineDescription: "Share a few details if you'd like to discuss your financial situation and possible next steps.",
    inlineCta: "Discuss My Options",
  },
  mortgage_refi_calculator: {
    label: "Mortgage Refinance Calculator",
    // BUSINESS DECISION (see audit F-07 / Sprint A item 9, still
    // unresolved in Sprint B): WeHelpFinance's current specialist
    // network covers debt relief, personal loans, and tax relief — NOT
    // mortgage or refinance lending. No category is attached here, and
    // no mortgage category/partner should be invented until the business
    // confirms a real mortgage/refinance partner exists. The inline
    // card's copy below is deliberately generic and truthful rather than
    // promising a mortgage specialist.
    note: "WeHelpFinance doesn't currently connect consumers with mortgage or refinance specialists directly. If reducing other debt could help your refinance readiness, pick the closest option below — or call us to talk through it.",
    inlineHeading: "Want to Discuss Your Financial Options?",
    inlineDescription: "Share a few details if you'd like to discuss your situation with a specialist.",
    inlineCta: "Discuss My Options",
  },
  insolvency_calculator: {
    label: "Canceled Debt Insolvency Calculator",
    // No forced category — a 1099-C question can come from someone who
    // already settled (a tax question) or someone still deciding (a
    // debt-relief question). Neither guess is safe to assume.
    inlineHeading: "Questions About Debt and Taxes?",
    inlineDescription: "Share a few details if you'd like to discuss your situation and possible next steps with a specialist. For filing advice on your return, talk to a tax professional.",
    inlineCta: "Discuss My Options",
  },
  protected_benefits_calculator: {
    label: "Social Security Garnishment Calculator",
    category: "debt-relief",
    inlineHeading: "Worried About a Collector and Your Benefits?",
    inlineDescription: "Share a few details and one of our debt specialists can review your debts and your options with you for free.",
    inlineCta: "Get My Free Debt Review",
  },
  fixed_income_debt_calculator: {
    label: "Retirement Income Debt Calculator",
    category: "debt-relief",
    inlineHeading: "Debt Payments Too Big for Your Fixed Income?",
    inlineDescription: "Share a few details and one of our debt specialists can talk through ways to lower what you pay each month, for free.",
    inlineCta: "Get My Free Debt Review",
  },
  retirement_withdrawal_calculator: {
    label: "401(k) & IRA Withdrawal Cost Calculator",
    category: "debt-relief",
    inlineHeading: "Before You Touch Your Retirement Savings",
    inlineDescription: "Share a few details and one of our debt specialists can go over other ways to handle the debt with you, for free. For tax advice on a withdrawal, talk to a tax professional.",
    inlineCta: "Explore Other Options",
  },
  letter_generator: {
    label: "Debt Letter Generator",
    category: "debt-relief",
    inlineHeading: "Want Help Beyond the Letter?",
    inlineDescription: "A letter is one step. Share a few details and a specialist can help you understand the debt relief options that may fit your situation — free, with no obligation.",
    inlineCta: "Discuss My Options",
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
