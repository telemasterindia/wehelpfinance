// src/lib/leads/submitLead.ts
//
// Shared submitter for every lead and contact form (Dec 2026 form audit).
//
// Before this file, five components each posted to Web3Forms with their
// own copy of the request code. That meant: no request timeout (a hung
// request left the button on "Submitting..." forever), a misleading
// "Network error" for any non-JSON reply (e.g. a 429 rate limit), a
// honeypot that was never read, no lead ID, and no record of the page or
// form a lead came from. All of that now lives here, once.
//
// Flow (fix 2, approved by Amit Dec 20; email rules from his final
// requirements the same day):
//   1. POST /api/leads → the server validates and saves the lead in Supabase.
//      The request uses keepalive, so it still reaches the server if the
//      visitor closes the tab right after pressing submit.
//   2. Only when the server confirms the row does the visitor see success.
//      • Server email mode: the server sends the notification itself and
//        retries it on a schedule; this browser sends nothing.
//      • Browser email mode: this browser sends the notification and
//        reports the result (accepted / failed / rate_limited / unconfirmed).
//   3. If the save fails (server/database down, timeout, network): a
//      BACKUP email whose subject starts DATABASE_SAVE_FAILED goes out —
//      from the server when it can, otherwise from this browser — and the
//      visitor is told the request could not be confirmed and to call.
//      Never a success screen, never a generate_lead event.
//   4. Validation errors and rate limits: show the message; nothing is sent.

import { derivePageType } from "@/lib/calculators/track";
import { CONSENT_VERSION } from "@/lib/leads/consent";
import type { LeadFormId } from "@/lib/leads/leadAnalytics";

export const W3F_KEY =
  process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY || "19b473ef-4a3d-4d3e-807d-82ed6bb3be99";
export const W3F_URL = "https://api.web3forms.com/submit";

export const SUBMIT_TIMEOUT_MS = 15_000;

export const PHONE_FALLBACK = "(718) 360-4806";

export type SubmitFailureKind = "timeout" | "network" | "rejected" | "rate_limited";

export type SubmitResult =
  | { ok: true; leadId: string; suppressed: boolean; possibleDuplicate: boolean; emailSent: boolean }
  | {
      ok: false;
      leadId: string;
      /** invalid: a field or consent was refused; rate_limited: too many;
       *  unconfirmed: the database save failed (backup email attempted). */
      kind: "invalid" | "rate_limited" | "unconfirmed";
      error: string;
      backupSent?: boolean;
    };

const UNCONFIRMED_MESSAGE =
  `We couldn't confirm that your request was saved. To make sure a specialist reaches you, please call us at ${PHONE_FALLBACK}.`;

const FIELD_MESSAGES: Record<string, string> = {
  email: "Please enter a valid email address.",
  phone: "Please enter a valid U.S. phone number.",
  first_name: "Please enter your first name.",
  last_name: "Please enter your last name.",
  full_name: "Please enter your name.",
  state: "Please select your state.",
  message: "Please enter a message.",
};

export function newLeadId(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
  } catch {
    // fall through
  }
  return `lead-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Address of the page the form is on (not the first page of the visit). */
export function currentPageUrl(): string {
  if (typeof window === "undefined") return "";
  return `${window.location.origin}${window.location.pathname}${window.location.search}`;
}

export function currentPagePath(): string {
  return typeof window === "undefined" ? "" : window.location.pathname;
}

export function getUtm(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const out: Record<string, string> = {};
  try {
    const p = new URLSearchParams(window.location.search);
    ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid"].forEach((k) => {
      const v = p.get(k);
      if (v) out[k] = v;
    });
    const stored = sessionStorage.getItem("whf_utm");
    if (stored) Object.assign(out, JSON.parse(stored) as Record<string, string>);
  } catch {
    // Ignore blocked storage or malformed campaign data.
  }
  return out;
}

export function getLandingPage(): string {
  if (typeof window === "undefined") return "";
  try {
    return sessionStorage.getItem("whf_landing") ?? window.location.href;
  } catch {
    return window.location.href;
  }
}

/** POST to Web3Forms with a timeout. Never throws. `retryable` is true for
 *  timeouts, network errors and 5xx replies (worth another try). */
export async function postToWeb3Forms(
  payload: Record<string, unknown>,
  timeoutMs = SUBMIT_TIMEOUT_MS,
): Promise<{ ok: true } | { ok: false; kind: SubmitFailureKind; error: string; retryable: boolean }> {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const body = JSON.stringify({ access_key: W3F_KEY, ...payload });
    const res = await fetch(W3F_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body,
      signal: controller?.signal,
      // keepalive lets the request finish if the tab closes (64 KB cap).
      keepalive: body.length < 60_000,
    });
    let json: { success?: boolean; message?: string } | null = null;
    try {
      json = (await res.json()) as { success?: boolean; message?: string };
    } catch {
      json = null;
    }
    if (res.status === 429) {
      return {
        ok: false,
        kind: "rate_limited",
        retryable: false,
        error: `We're getting a lot of requests right now and yours didn't go through. Please try again in a few minutes, or call ${PHONE_FALLBACK}.`,
      };
    }
    if (!res.ok || !json || json.success !== true) {
      return {
        ok: false,
        kind: "rejected",
        retryable: res.status >= 500,
        error: `Your request didn't go through. Please try again, or call ${PHONE_FALLBACK}.`,
      };
    }
    return { ok: true };
  } catch (err) {
    const aborted = err instanceof DOMException && err.name === "AbortError";
    return aborted
      ? {
          ok: false,
          kind: "timeout",
          retryable: true,
          error: `This is taking too long and your request didn't go through. Please try again, or call ${PHONE_FALLBACK}.`,
        }
      : {
          ok: false,
          kind: "network",
          retryable: true,
          error: `We couldn't reach our server, so your request didn't go through. Check your connection and try again, or call ${PHONE_FALLBACK}.`,
        };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

type SaveOutcome =
  | { kind: "saved"; possibleDuplicate: boolean; serverSendsEmail: boolean }
  | { kind: "suppressed" }
  | { kind: "invalid"; message: string }
  | { kind: "rate_limited" }
  | { kind: "failed"; serverBackupAccepted: boolean };

/** Step 1: ask our server to save the lead. Never throws. */
async function saveToDatabase(body: Record<string, unknown>): Promise<SaveOutcome> {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), SUBMIT_TIMEOUT_MS) : null;
  try {
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
      signal: controller?.signal,
      cache: "no-store",
      keepalive: true,
    });
    const json = (await res.json().catch(() => null)) as
      | {
          ok?: boolean;
          saved?: boolean;
          suppressed?: boolean;
          code?: string;
          field?: string;
          possible_duplicate?: boolean;
          email_mode?: string;
          backup_email?: string;
          email_already_accepted?: boolean;
        }
      | null;
    if (res.ok && json?.ok && json.suppressed) return { kind: "suppressed" };
    // Success ONLY when the server says the database confirmed the row.
    if (res.ok && json?.ok && json.saved === true) {
      return {
        kind: "saved",
        possibleDuplicate: json.possible_duplicate === true,
        serverSendsEmail: json.email_mode === "server" || json.email_already_accepted === true,
      };
    }
    if (res.status === 429 || json?.code === "rate_limited") return { kind: "rate_limited" };
    if (res.status === 400 && (json?.code === "invalid_field" || json?.code === "consent_required")) {
      const message =
        json.code === "consent_required"
          ? "Please check the box to confirm you agree to be contacted before continuing."
          : FIELD_MESSAGES[json.field ?? ""] ?? "Please check your details and try again.";
      return { kind: "invalid", message };
    }
    return { kind: "failed", serverBackupAccepted: json?.backup_email === "accepted" };
  } catch {
    return { kind: "failed", serverBackupAccepted: false };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

const EMAIL_RETRY_DELAYS_MS = [1000, 2500];
const EMAIL_RETRY_TIMEOUT_MS = 8000;

/** Send a Web3Forms email, retrying up to twice on timeouts, network
 *  errors and 5xx replies. A 4xx (e.g. 429 rate limit) is not retried. */
export type BrowserEmailOutcome = "accepted" | "failed" | "rate_limited" | "unconfirmed";

export async function postToWeb3FormsWithRetry(
  payload: Record<string, unknown>,
  delays: number[] = EMAIL_RETRY_DELAYS_MS,
): Promise<{ ok: boolean; attempts: number; outcome: BrowserEmailOutcome }> {
  let attempts = 0;
  let outcome: BrowserEmailOutcome = "failed";
  for (let i = 0; i <= delays.length; i++) {
    attempts++;
    const r = await postToWeb3Forms(payload, i === 0 ? SUBMIT_TIMEOUT_MS : EMAIL_RETRY_TIMEOUT_MS);
    if (r.ok) return { ok: true, attempts, outcome: "accepted" };
    // A timeout means the request went out but no answer came back: it may
    // or may not have been accepted, so it is "unconfirmed", not "failed".
    outcome = r.kind === "timeout" ? "unconfirmed" : r.kind === "rate_limited" ? "rate_limited" : "failed";
    if (!r.retryable || i === delays.length) return { ok: false, attempts, outcome };
    await new Promise((res) => setTimeout(res, delays[i]));
  }
  return { ok: false, attempts, outcome };
}

/** Tell our server what happened to a Web3Forms email. Fire and forget. */
function reportEmailResult(leadId: string, kind: "notification" | "backup", outcome: BrowserEmailOutcome): void {
  try {
    void fetch("/api/leads/email-result", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lead_id: leadId, kind, status: outcome }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Non-fatal: the whf_lead_attention view lists unconfirmed emails anyway.
  }
}

/** Same rule as isTestLead() on the server: not the live site, a reserved
 *  example address, or a first name starting with TEST. */
export function isBrowserTestLead(fields: Record<string, string>, email: string): boolean {
  if (typeof window !== "undefined") {
    const host = (window.location?.hostname ?? "").toLowerCase();
    if (host !== "wehelpfinance.com" && host !== "www.wehelpfinance.com") return true;
  }
  if (/@(example\.(com|org|net)|test\.invalid)$/i.test(email)) return true;
  return /^\s*TEST\b/.test(fields.first_name || fields.full_name || fields.name || "");
}

/** Fields the server/database accepts (everything else is email-only). */
function databaseBody(
  fields: Record<string, string>,
  base: Record<string, unknown>,
): Record<string, unknown> {
  const body: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(fields)) body[k] = v;
  if (fields.name && !fields.full_name) body.full_name = fields.name;
  if (fields.source && !fields.lead_source) body.lead_source = fields.source;
  for (const k of ["report_generated", "report_printed", "report_downloaded"]) {
    if (fields[k] === "yes") body[k] = true;
    else if (fields[k] === "no") body[k] = false;
  }
  delete body.device;
  delete body.browser;
  return body;
}

/**
 * Submit one lead. `fields` are the form's own fields (names, contact,
 * qualifiers). This adds the lead ID, form ID, page, landing page, UTM,
 * consent version and timestamp, saves it, then sends the email.
 *
 * `leadId`: pass the same ID for every retry of the same form, so the
 * database keeps one row (idempotency). `honeypot` is the hidden field's
 * value; when it is filled nothing is sent and `suppressed` is true.
 */
export async function submitLead(
  fields: Record<string, string>,
  opts: {
    formId: LeadFormId;
    subject: string;
    fromName?: string;
    honeypot?: string;
    includeConsent?: boolean;
    consentGiven?: boolean;
    leadId?: string;
    /** Test hook: waits between email retries (default 1 s, 2.5 s). */
    emailRetryDelaysMs?: number[];
  },
): Promise<SubmitResult> {
  const leadId = opts.leadId ?? newLeadId();

  if (opts.honeypot && opts.honeypot.trim() !== "") {
    return { ok: true, leadId, suppressed: true, possibleDuplicate: false, emailSent: false };
  }

  const email = (fields.email ?? "").trim();
  const phone = (fields.phone ?? "").trim();
  const utm = getUtm();
  const pagePath = currentPagePath();
  const context = {
    lead_id: leadId,
    form_id: opts.formId,
    page_url: currentPageUrl(),
    page_type: derivePageType(pagePath),
    landing_page: getLandingPage(),
    referrer: typeof document !== "undefined" ? document.referrer : "",
    utm_source: utm.utm_source ?? "",
    utm_medium: utm.utm_medium ?? "",
    utm_campaign: utm.utm_campaign ?? "",
    utm_term: utm.utm_term ?? "",
    utm_content: utm.utm_content ?? "",
    gclid: utm.gclid ?? "",
    fbclid: utm.fbclid ?? "",
  };
  const consent: Record<string, unknown> = opts.includeConsent
    ? { consent_given: opts.consentGiven === true, consent_version: CONSENT_VERSION }
    : {};

  // 1. Database first.
  const saved = await saveToDatabase(
    databaseBody({ ...fields, email, phone }, { ...context, ...consent, email_subject: opts.subject, honeypot: "" }),
  );
  if (saved.kind === "suppressed") {
    return { ok: true, leadId, suppressed: true, possibleDuplicate: false, emailSent: false };
  }
  if (saved.kind === "invalid") return { ok: false, leadId, kind: "invalid", error: saved.message };
  if (saved.kind === "rate_limited") {
    return {
      ok: false,
      leadId,
      kind: "rate_limited",
      error: `We've received several requests from you already. Please call us at ${PHONE_FALLBACK} instead.`,
    };
  }

  const dbSaved = saved.kind === "saved";
  const test = isBrowserTestLead(fields, email);
  const emailPayload: Record<string, unknown> = {
    subject:
      (test ? "[TEST — not a real lead] " : "") +
      (dbSaved ? opts.subject : `DATABASE_SAVE_FAILED — ${opts.subject}`),
    ...(test ? { test_lead: "YES — fake test submission, do not contact" } : {}),
    // from_name identifies the business as the email sender, never the
    // customer; replyto makes "Reply" in the inbox address the customer.
    from_name: opts.fromName ?? "WeHelpFinance Leads",
    replyto: email,
    database_status: dbSaved ? "SAVED" : "DATABASE_SAVE_FAILED",
    ...fields,
    email,
    phone,
    ...context,
    possible_duplicate: dbSaved && saved.possibleDuplicate ? "yes - same email or phone in the last 24 hours" : "no",
    timestamp: new Date().toISOString(),
    botcheck: "",
  };
  if (opts.includeConsent) {
    // Consent evidence. Forms block submission until consent is ticked,
    // so this is "yes" in practice; it is sent so each record stands alone.
    emailPayload.consent_given = opts.consentGiven ? "yes" : "no";
    emailPayload.consent_version = CONSENT_VERSION;
  }

  // 2. Email. The server already handles it when it said so: for a saved
  //    lead in server mode, or when its own backup email was accepted.
  const serverHandles =
    (saved.kind === "saved" && saved.serverSendsEmail) || (saved.kind === "failed" && saved.serverBackupAccepted);
  let emailOk = serverHandles;
  if (!serverHandles) {
    const emailed = await postToWeb3FormsWithRetry(emailPayload, opts.emailRetryDelaysMs);
    reportEmailResult(leadId, dbSaved ? "notification" : "backup", emailed.outcome);
    emailOk = emailed.ok;
  }

  if (saved.kind === "saved") {
    return { ok: true, leadId, suppressed: false, possibleDuplicate: saved.possibleDuplicate, emailSent: emailOk };
  }
  // 3. Save failed: never a success, whatever the backup email did.
  return {
    ok: false,
    leadId,
    kind: "unconfirmed",
    backupSent: emailOk,
    error: UNCONFIRMED_MESSAGE,
  };
}
