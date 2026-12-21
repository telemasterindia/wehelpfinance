// src/lib/leads/leadAnalytics.ts
//
// The one place that sends the `generate_lead` conversion event.
//
// Rules (Dec 2026 form audit, fixes 3 and 5):
// • Fire only after the lead was accepted, never on a failed submit.
// • Fire exactly once per lead_id, even if a component re-renders or the
//   visitor double-submits.
// • Carry form_id, page_path and lead_id so a conversion can be traced to
//   the form and page that produced it.
// • Resolve only when GA4 confirms the hit was handed off (event_callback)
//   or after a short cap, so a redirect to /thank-you right after does not
//   cancel the event.

import { derivePageType } from "@/lib/calculators/track";

export type LeadFormId =
  | "main_lead_form"
  | "city_guide_form"
  | "inline_consultation_card"
  | "report_consultation_popup"
  | "contact_form";

const SENT_KEY = "whf_ga_leads_sent";
const CALLBACK_CAP_MS = 1500;

function alreadySent(leadId: string): boolean {
  try {
    const raw = sessionStorage.getItem(SENT_KEY);
    const ids = raw ? (JSON.parse(raw) as string[]) : [];
    return ids.includes(leadId);
  } catch {
    return false;
  }
}

function markSent(leadId: string): void {
  try {
    const raw = sessionStorage.getItem(SENT_KEY);
    const ids = raw ? (JSON.parse(raw) as string[]) : [];
    ids.push(leadId);
    sessionStorage.setItem(SENT_KEY, JSON.stringify(ids.slice(-20)));
  } catch {
    // Storage blocked: the in-memory submitted state still guards re-sends.
  }
}

/** Sends a GA4 event and resolves once GA4 has handed it off, or after
 *  the cap. Never rejects, never throws. */
export function sendGaEvent(
  event: string,
  params: Record<string, string | number | boolean | undefined>,
  capMs = CALLBACK_CAP_MS,
): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || typeof window.gtag !== "function") {
      resolve();
      return;
    }
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve();
    };
    const timer = window.setTimeout(finish, capMs);
    try {
      window.gtag("event", event, {
        ...params,
        event_callback: () => {
          window.clearTimeout(timer);
          finish();
        },
      });
    } catch {
      window.clearTimeout(timer);
      finish();
    }
  });
}

/** The database save failed. Not a conversion: a monitoring signal only. */
export function trackLeadUnconfirmed(p: { formId: LeadFormId; leadId: string; backupSent: boolean }): void {
  void sendGaEvent("lead_save_unconfirmed", {
    event_category: "Lead Form",
    form_id: p.formId,
    lead_id: p.leadId,
    backup_email: p.backupSent ? "sent" : "failed",
  });
}

export function trackLeadSuccess(p: {
  formId: LeadFormId;
  leadId: string;
  leadType?: string;
  leadState?: string;
  tool?: string;
  leadSource?: string;
  debtAmount?: string;
}): Promise<void> {
  if (!p.leadId || alreadySent(p.leadId)) return Promise.resolve();
  markSent(p.leadId);
  const pagePath = typeof window !== "undefined" ? window.location.pathname : "";
  return sendGaEvent("generate_lead", {
    event_category: "Lead Form",
    form_id: p.formId,
    lead_id: p.leadId,
    page_path: pagePath,
    page_type: derivePageType(pagePath),
    lead_type: p.leadType,
    lead_state: p.leadState,
    tool: p.tool,
    lead_source: p.leadSource,
    debt_amount: p.debtAmount,
  });
}
