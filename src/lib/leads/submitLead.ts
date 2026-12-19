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
// Success is reported ONLY when the endpoint returns HTTP 2xx and
// `success: true`. Every other outcome returns { ok: false } with a
// message the form can show; no form may show success on a failure.

import { derivePageType } from "@/lib/calculators/track";
import { CONSENT_VERSION } from "@/lib/leads/consent";
import type { LeadFormId } from "@/lib/leads/leadAnalytics";

export const W3F_KEY =
  process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY || "19b473ef-4a3d-4d3e-807d-82ed6bb3be99";
export const W3F_URL = "https://api.web3forms.com/submit";

export const SUBMIT_TIMEOUT_MS = 15_000;
const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;
const RECENT_KEY = "whf_recent_lead_fp";

export const PHONE_FALLBACK = "(718) 360-4806";

export type SubmitFailureKind = "timeout" | "network" | "rejected" | "rate_limited";

export type SubmitResult =
  | { ok: true; leadId: string; suppressed: boolean; possibleDuplicate: boolean }
  | { ok: false; leadId: string; kind: SubmitFailureKind; error: string };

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

/** SHA-256 of normalised email + phone digits. Only this hash is kept in
 *  the browser, never the contact details themselves. */
async function fingerprint(email: string, phone: string): Promise<string | null> {
  try {
    const text = `${email.trim().toLowerCase()}|${phone.replace(/\D/g, "").slice(-10)}`;
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  } catch {
    return null;
  }
}

function readRecent(): { fp: string; at: number }[] {
  try {
    const raw = sessionStorage.getItem(RECENT_KEY);
    const list = raw ? (JSON.parse(raw) as { fp: string; at: number }[]) : [];
    return list.filter((r) => Date.now() - r.at < DUPLICATE_WINDOW_MS);
  } catch {
    return [];
  }
}

function rememberRecent(fp: string): void {
  try {
    const list = readRecent();
    list.push({ fp, at: Date.now() });
    sessionStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(-10)));
  } catch {
    // Non-fatal.
  }
}

/** POST to Web3Forms with a timeout. Never throws. */
export async function postToWeb3Forms(
  payload: Record<string, unknown>,
): Promise<{ ok: true } | { ok: false; kind: SubmitFailureKind; error: string }> {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), SUBMIT_TIMEOUT_MS) : null;
  try {
    const res = await fetch(W3F_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ access_key: W3F_KEY, ...payload }),
      signal: controller?.signal,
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
        error: `We're getting a lot of requests right now and yours didn't go through. Please try again in a few minutes, or call ${PHONE_FALLBACK}.`,
      };
    }
    if (!res.ok || !json || json.success !== true) {
      return {
        ok: false,
        kind: "rejected",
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
          error: `This is taking too long and your request didn't go through. Please try again, or call ${PHONE_FALLBACK}.`,
        }
      : {
          ok: false,
          kind: "network",
          error: `We couldn't reach our server, so your request didn't go through. Check your connection and try again, or call ${PHONE_FALLBACK}.`,
        };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * Submit one lead. `fields` are the form's own fields (names, contact,
 * qualifiers). This adds the lead ID, form ID, page, landing page, UTM,
 * consent version, duplicate flag and timestamp, then sends it.
 *
 * `honeypot` is the value of the form's hidden field. Real visitors never
 * fill it; when it is filled the lead is dropped and the form is told
 * `suppressed: true`, so it can show its normal success screen to the bot
 * without sending anything or firing a conversion.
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
  },
): Promise<SubmitResult> {
  const leadId = newLeadId();

  if (opts.honeypot && opts.honeypot.trim() !== "") {
    return { ok: true, leadId, suppressed: true, possibleDuplicate: false };
  }

  const email = (fields.email ?? "").trim();
  const phone = (fields.phone ?? "").trim();
  const fp = email || phone ? await fingerprint(email, phone) : null;
  const possibleDuplicate = fp ? readRecent().some((r) => r.fp === fp) : false;

  const utm = getUtm();
  const pagePath = currentPagePath();
  const payload: Record<string, unknown> = {
    subject: opts.subject,
    // from_name identifies the business as the email sender, never the
    // customer; replyto makes "Reply" in the inbox address the customer.
    from_name: opts.fromName ?? "WeHelpFinance Leads",
    replyto: email,
    ...fields,
    email,
    phone,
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
    possible_duplicate: possibleDuplicate ? "yes - same email and phone in the last 10 minutes" : "no",
    timestamp: new Date().toISOString(),
    botcheck: "",
  };
  if (opts.includeConsent) {
    // Consent evidence. Forms block submission until consent is ticked,
    // so this is "yes" in practice; it is sent so each record stands alone.
    payload.consent_given = opts.consentGiven ? "yes" : "no";
    payload.consent_version = CONSENT_VERSION;
  }

  const result = await postToWeb3Forms(payload);
  if (!result.ok) return { ok: false, leadId, kind: result.kind, error: result.error };
  if (fp) rememberRecent(fp);
  return { ok: true, leadId, suppressed: false, possibleDuplicate };
}
