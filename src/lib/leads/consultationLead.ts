// src/lib/leads/consultationLead.ts
//
// Shared lead-handling for the Financial Consultation flow.
//
// Leads are posted through the shared submitter in submitLead.ts (same
// Web3Forms endpoint, access key and field names as every other form), so
// each consultation lead lands in the same inbox with the same shape plus
// lead_id, form_id and page_url.
//
// ADDITION 3 compliance: auto-captures internal metadata (tool, URL,
// timestamp, report flags, source, UTM, referrer, device, browser)
// as hidden Web3Forms fields. These are never rendered to the user.

import { submitLead } from "@/lib/leads/submitLead";
import { validateEmail, validateName, validatePhone } from "@/lib/leads/validation";

export interface ConsultationContact {
  fullName: string;
  phone: string;
  email: string;
  /** Affirmative consent checkbox state — submission is blocked
   *  client-side (FinancialConsultationModal) unless this is true. */
  consentGiven: boolean;
  // Sprint B additions — optional so the existing FinancialConsultationModal
  // (single "Full name" field, no state) keeps working unchanged. The new
  // InlineConsultationCard sets these explicitly; when it does, `fullName`
  // is derived as `${firstName} ${lastName}`.trim() so the payload's
  // from_name/full_name fields stay populated for either caller.
  firstName?: string;
  lastName?: string;
  state?: string;
  /** Value of the form's hidden honeypot field; real visitors leave it empty. */
  honeypot?: string;
  /** Same ID for every retry of the same form (idempotency). */
  leadId?: string;
}

/** Fields the InlineConsultationCard collects (first/last name + state,
 *  matching the primary LeadForm's contact-step shape) — separate from
 *  ConsultationContact's more permissive `fullName`-only modal shape. */
export interface InlineConsultationFields {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  state: string;
}

/** Validation for the inline consultation card. Uses the site-wide rules
 *  in validation.ts (Dec 2026 form audit: this card used to accept any
 *  10+ digits and a looser email check than the main form). */
export function validateInlineConsultation(f: InlineConsultationFields): string | null {
  return (
    validateName(f.firstName, "first name") ??
    validateName(f.lastName, "last name") ??
    validatePhone(f.phone) ??
    validateEmail(f.email) ??
    (f.state ? null : "Please select your state.")
  );
}

export interface ConsultationMeta {
  toolName: string;               // slug, e.g. "budget_planner"
  reportGenerated: boolean;
  reportPrinted: boolean;
  reportDownloaded: boolean;
  /** Sprint B: which surface generated this lead — defaults to the
   *  existing "financial_consultation_modal" value so the post-report
   *  modal's behavior is unchanged. InlineConsultationCard passes its
   *  own source slug (matching src/lib/leads/sourceContext.ts) instead. */
  source?: string;
  /** Sprint B: LeadForm category, when the calculator's source maps to
   *  one unambiguously (see sourceContext.ts). Never guessed here. */
  category?: string;
}

/** Same site-wide rules as every other lead form. Consent is checked
 *  separately by the caller; this only validates contact fields. */
export function validateConsultation(c: Pick<ConsultationContact, "fullName" | "phone" | "email">): string | null {
  return validateName(c.fullName, "full name") ?? validatePhone(c.phone) ?? validateEmail(c.email);
}

/** Coarse, non-identifying device + browser hints from the UA string. */
function deviceInfo(): { device: string; browser: string } {
  if (typeof navigator === "undefined") return { device: "", browser: "" };
  const ua = navigator.userAgent || "";
  const device = /Mobi|Android|iPhone|iPad|iPod/i.test(ua)
    ? /iPad|Tablet/i.test(ua)
      ? "Tablet"
      : "Mobile"
    : "Desktop";
  let browser = "Other";
  if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/OPR\//i.test(ua) || /Opera/i.test(ua)) browser = "Opera";
  else if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) browser = "Chrome";
  else if (/Firefox\//i.test(ua)) browser = "Firefox";
  else if (/Safari\//i.test(ua) && /Version\//i.test(ua)) browser = "Safari";
  return { device, browser };
}

/**
 * Submit a consultation lead through the shared submitter (submitLead.ts),
 * which adds the lead ID, form ID, page URL, UTM, consent version, timeout
 * and duplicate flag. Returns {ok} and never throws, so the UI can always
 * resolve to a state.
 */
export async function submitConsultationLead(
  contact: ConsultationContact,
  meta: ConsultationMeta,
  formId: "inline_consultation_card" | "report_consultation_popup" = "report_consultation_popup",
): Promise<{
  ok: boolean;
  error?: string;
  leadId?: string;
  suppressed?: boolean;
  unconfirmed?: boolean;
  backupSent?: boolean;
}> {
  const { device, browser } = deviceInfo();
  const res = await submitLead(
    {
      full_name: contact.fullName.trim(),
      first_name: contact.firstName?.trim() ?? "",
      last_name: contact.lastName?.trim() ?? "",
      phone: contact.phone.trim(),
      email: contact.email.trim(),
      state: contact.state ?? "",
      lead_type: "Free Financial Consultation",
      // Auto-captured metadata (internal only, never shown to the user)
      tool_name: meta.toolName,
      source: meta.source ?? "financial_consultation_modal",
      category: meta.category ?? "",
      report_generated: meta.reportGenerated ? "yes" : "no",
      report_printed: meta.reportPrinted ? "yes" : "no",
      report_downloaded: meta.reportDownloaded ? "yes" : "no",
      device,
      browser,
    },
    {
      formId,
      leadId: contact.leadId,
      subject: `Free Financial Consultation Request — ${meta.toolName}`,
      honeypot: contact.honeypot,
      includeConsent: true,
      consentGiven: contact.consentGiven,
    },
  );
  if (!res.ok) {
    return {
      ok: false,
      error: res.error,
      leadId: res.leadId,
      unconfirmed: res.kind === "unconfirmed",
      backupSent: res.backupSent,
    };
  }
  return { ok: true, leadId: res.leadId, suppressed: res.suppressed };
}

// Session suppressor: once a visitor submits, don't re-prompt this session.
const SUBMITTED_KEY = "whf_consult_submitted";
export function wasConsultationSubmitted(): boolean {
  try {
    return sessionStorage.getItem(SUBMITTED_KEY) === "1";
  } catch {
    return false;
  }
}
export function markConsultationSubmitted(): void {
  try {
    sessionStorage.setItem(SUBMITTED_KEY, "1");
  } catch {
    // Non-fatal in privacy-restricted browsers.
  }
}
