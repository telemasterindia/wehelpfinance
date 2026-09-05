// lib/leads/formHeading.ts
//
// Form-UX v2 follow-up (Sprint G.3 family) — single shared source for the
// "A few quick details for {City} {service}" contextual consultation-form
// heading, used by both CityConsultationForm.tsx (the 5 new city guide
// pages) and LeadForm.tsx's step-2 header (the hub pages and the 21
// existing /debt-settlement/{city} pages).
//
// Deliberately a NEW, small, lowercase display-name map rather than
// reusing LeadForm's own `CAT_LABEL` — CAT_LABEL is Title Case ("Debt
// Relief") because it labels LeadForm's own step-1 buttons; embedding
// that casing mid-sentence ("for Miami Debt Relief") would read wrong.
// This is the single place both forms pull the natural-language phrase
// from, so there's one source of truth for the service name, not two.
//
// This heading is a UX/CRO personalization string only — it never implies
// a local office, local staff, or a guaranteed local provider (Sprint G.3
// form-fix v2 Section 5). It only ever says where the consumer already is
// (city) and what they're asking about (service).

import type { Category } from "@/components/LeadForm";

export const SERVICE_DISPLAY_NAME: Record<Category, string> = {
  "debt-relief": "debt relief",
  "personal-loan": "personal loans",
  "personal-loans": "personal loans",
  "tax-relief": "tax relief",
};

/**
 * Builds the contextual form heading with the exact fallback order the
 * Business Owner specified:
 *   city + service  -> "A few quick details for Miami debt relief"
 *   service only    -> "A few quick details for debt relief"
 *   city only       -> "A few quick details for Miami"
 *   neither         -> "A few quick details"
 * Never renders "undefined"/"null"/empty parentheses/slugs — a missing
 * value is simply omitted rather than defaulted to a placeholder string.
 */
export function getContextualFormHeading(city?: string, category?: Category): string {
  const service = category ? SERVICE_DISPLAY_NAME[category] : undefined;
  if (city && service) return `A few quick details for ${city} ${service}`;
  if (service) return `A few quick details for ${service}`;
  if (city) return `A few quick details for ${city}`;
  return "A few quick details";
}
