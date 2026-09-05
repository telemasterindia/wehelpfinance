// src/lib/leads/consent.ts
//
// Shared consent configuration for every lead-capture surface
// (LeadForm, FinancialConsultationModal). Centralized so the copy
// and version tag can be changed in exactly one place.
//
// ─────────────────────────────────────────────────────────────────
// PROVISIONAL WORDING — NOT LEGALLY REVIEWED.
//
// This text and the surrounding consent-capture architecture (an
// unchecked-by-default checkbox required before submission, a
// consent_version tag sent with the lead) are a structural best-effort
// based on an internal audit. Neither this copy nor the presence of a
// checkbox has been reviewed or approved by licensed U.S. counsel, and
// nothing here should be represented to consumers, partners, or
// regulators as a compliance determination.
//
// Any change to this wording — or to whether/how consent is captured —
// should go through counsel review before shipping. Bump
// CONSENT_VERSION whenever CONSENT_DISCLOSURE_TEXT changes so past
// leads remain attributable to the disclosure they actually saw.
// ─────────────────────────────────────────────────────────────────

/** Bump this whenever CONSENT_DISCLOSURE_TEXT changes. */
export const CONSENT_VERSION = "v1";

export const CONSENT_DISCLOSURE_TEXT =
  "I agree to be contacted by WeHelpFinance and its specialist partners about my request — by phone, text, or email, including by automated telephone dialing systems and prerecorded messages — even if my number is on a do-not-call list. This isn't required to purchase anything, and I can opt out at any time.";

export const CONSENT_REQUIRED_ERROR =
  "Please check the box to confirm you agree to be contacted before continuing.";
