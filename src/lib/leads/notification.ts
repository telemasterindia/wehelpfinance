// src/lib/leads/notification.ts
//
// Lead email notifications through Web3Forms, written so the SERVER can
// send them (Amit's Dec 20 final requirements: "Do not rely on browser
// JavaScript as the only mechanism for sending email").
//
// Kept free of Next.js imports so it can be unit-tested with plain Node.
//
// What counts as what (recorded for every attempt):
//   accepted     Web3Forms answered HTTP 200 with success:true. This means
//                Web3Forms ACCEPTED the message for sending. It does not
//                prove it reached the inbox; Web3Forms gives no delivery
//                receipt on this API.
//   failed       Web3Forms answered with an error, or the request could not
//                be made. Retried when the error is temporary.
//   rate_limited Web3Forms answered 429 (its limit lasts about an hour).
//   unconfirmed  The request was sent but no answer came back in time, so
//                it may or may not have been accepted. Retried; a retry can
//                produce a second copy of the same email, which is safer
//                than none. Every copy carries the same lead ID.
//
// Nothing here logs a name, email, phone or note. Provider messages are
// stored only after removing anything that looks like an address or number.

export type EmailKind = "notification" | "backup";
export type EmailChannel = "browser" | "server" | "cron" | "admin";
export type EmailOutcome = "accepted" | "failed" | "rate_limited" | "unconfirmed";

export interface SendResult {
  outcome: EmailOutcome;
  httpStatus: number | null;
  /** Short, PII-free code for logs and the attempt table. */
  code: string;
  /** Provider's own message, cleaned (see sanitizeProviderMessage). */
  message: string;
  retryable: boolean;
}

export const W3F_SUBMIT_URL = "https://api.web3forms.com/submit";
export const SERVER_SEND_TIMEOUT_MS = 10_000;
/** Total attempts the queue makes before a lead is left for a person. */
export const MAX_NOTIFICATION_ATTEMPTS = 6;
/** Minutes to wait before attempt 2, 3, 4, 5, 6. A 429 waits 65 minutes. */
export const RETRY_SCHEDULE_MINUTES = [1, 5, 15, 60, 240];
export const RATE_LIMIT_WAIT_MINUTES = 65;
/** Quick in-request retries the server makes right after saving. */
export const QUICK_RETRY_DELAYS_MS = [1000, 3000];

/** Remove anything that could be personal data from a provider message. */
export function sanitizeProviderMessage(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/[^\s@]+@[^\s@]+/g, "[redacted]")
    .replace(/\d[\d\s().-]{3,}\d/g, "[number]")
    .replace(/[\r\n\t]+/g, " ")
    .trim()
    .slice(0, 160);
}

/** Turn a Web3Forms HTTP answer into an outcome. */
export function classifyWeb3FormsResponse(status: number, json: unknown): SendResult {
  const body = (json && typeof json === "object" ? json : {}) as { success?: unknown; message?: unknown };
  const message = sanitizeProviderMessage(body.message);
  if (status === 200 && body.success === true) {
    return { outcome: "accepted", httpStatus: status, code: "w3f_accepted", message, retryable: false };
  }
  if (status === 429) {
    return { outcome: "rate_limited", httpStatus: status, code: "w3f_429", message, retryable: true };
  }
  // 403 is what Web3Forms returns to a server that is not on its safelist
  // (or an account without the paid plan that allows server calls). It is
  // retried, because the queue may run again after the setting is fixed.
  if (status === 403) {
    return { outcome: "failed", httpStatus: status, code: "w3f_403", message, retryable: true };
  }
  if (status >= 500) {
    return { outcome: "failed", httpStatus: status, code: `w3f_${status}`, message, retryable: true };
  }
  if (status === 200) {
    // HTTP 200 but success was not true: Web3Forms refused the message.
    return { outcome: "failed", httpStatus: status, code: "w3f_refused", message, retryable: false };
  }
  return { outcome: "failed", httpStatus: status, code: `w3f_${status}`, message, retryable: false };
}

/** POST one email to Web3Forms. Never throws. */
export async function sendWeb3Forms(
  payload: Record<string, string>,
  opts: { accessKey: string; fetchImpl?: typeof fetch; timeoutMs?: number },
): Promise<SendResult> {
  if (!opts.accessKey) {
    return { outcome: "failed", httpStatus: null, code: "w3f_no_key", message: "", retryable: false };
  }
  const doFetch = opts.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), opts.timeoutMs ?? SERVER_SEND_TIMEOUT_MS);
  try {
    const res = await doFetch(W3F_SUBMIT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ access_key: opts.accessKey, ...payload }),
      signal: controller.signal,
      cache: "no-store",
    });
    let json: unknown = null;
    try {
      json = await res.json();
    } catch {
      json = null;
    }
    return classifyWeb3FormsResponse(res.status, json);
  } catch (err) {
    const aborted = err instanceof Error && err.name === "AbortError";
    return aborted
      ? { outcome: "unconfirmed", httpStatus: null, code: "w3f_timeout", message: "", retryable: true }
      : { outcome: "failed", httpStatus: null, code: "w3f_network", message: "", retryable: true };
  } finally {
    clearTimeout(timer);
  }
}

// ── Email content ──────────────────────────────────────────────────

const FORM_LABELS: Record<string, string> = {
  main_lead_form: "Main lead form (Get Help)",
  city_guide_form: "City guide form",
  inline_consultation_card: "Inline consultation card",
  report_consultation_popup: "Report consultation popup",
  contact_form: "Contact form",
};

/** Lead row fields copied into the email, in this order, with labels. */
const EMAIL_FIELDS: [string, string][] = [
  ["lead_id", "Lead ID"],
  ["form_id", "Form"],
  ["category", "Category"],
  ["lead_type", "Lead type"],
  ["first_name", "First name"],
  ["last_name", "Last name"],
  ["full_name", "Full name"],
  ["email", "Email"],
  ["phone", "Phone"],
  ["state", "State"],
  ["debt_amount", "Debt amount"],
  ["loan_amount", "Loan amount"],
  ["tax_debt", "Tax debt"],
  ["credit_score", "Credit score"],
  ["employment", "Employment"],
  ["irs_notice", "IRS notice"],
  ["in_collections", "In collections"],
  ["notes", "Notes"],
  ["message", "Message"],
  ["tool_name", "Tool"],
  ["source_tool", "Source tool"],
  ["lead_source", "Lead source"],
  ["report_generated", "Report generated"],
  ["report_printed", "Report printed"],
  ["report_downloaded", "Report downloaded"],
  ["page_url", "Source page"],
  ["page_type", "Page type"],
  ["landing_page", "Landing page"],
  ["referrer", "Referrer"],
  ["utm_source", "utm_source"],
  ["utm_medium", "utm_medium"],
  ["utm_campaign", "utm_campaign"],
  ["utm_term", "utm_term"],
  ["utm_content", "utm_content"],
  ["gclid", "gclid"],
  ["fbclid", "fbclid"],
  ["consent_given", "Consent given"],
  ["consent_version", "Consent version"],
  ["consent_text", "Consent text shown"],
  ["consent_at", "Consent time (UTC)"],
  ["created_at", "Submitted at (UTC)"],
  ["possible_duplicate", "Possible duplicate (same email/phone in 24 h)"],
];

/** A lead is a test lead when it is not on production, or uses a reserved
 *  example address, or its notes/message say TEST. Its email is marked. */
export function isTestLead(row: Record<string, unknown>, environment: string): boolean {
  if (environment !== "production") return true;
  const email = String(row.email ?? "").toLowerCase();
  if (/@(example\.(com|org|net)|test\.invalid)$/.test(email)) return true;
  const firstName = String(row.first_name ?? row.full_name ?? "");
  return /^\s*TEST\b/.test(firstName);
}

function cleanSubject(s: unknown): string {
  return String(s ?? "")
    .replace(/[\r\n\t]+/g, " ")
    .trim()
    .slice(0, 200);
}

export function defaultSubject(row: Record<string, unknown>): string {
  const form = String(row.form_id ?? "");
  if (form === "contact_form") return "Contact Form — WeHelpFinance";
  if (form === "inline_consultation_card" || form === "report_consultation_popup") {
    return `Free Financial Consultation Request — ${row.tool_name ?? "WeHelpFinance"}`;
  }
  return `New ${row.category ?? "Debt Relief"} Lead - ${row.state ?? "Unknown State"}`;
}

/** Build the Web3Forms fields for one email about one lead. */
export function buildEmailPayload(
  row: Record<string, unknown>,
  opts: { kind: EmailKind; environment: string; attempt: number; channel: EmailChannel },
): Record<string, string> {
  const base = cleanSubject(row.notification_subject) || defaultSubject(row);
  const test = isTestLead(row, opts.environment);
  const subject =
    (test ? "[TEST — not a real lead] " : "") +
    (opts.kind === "backup" ? "DATABASE_SAVE_FAILED — " : "") +
    base;
  const out: Record<string, string> = {
    subject,
    from_name: row.form_id === "contact_form" ? "WeHelpFinance Contact" : "WeHelpFinance Leads",
    database_status: opts.kind === "backup" ? "DATABASE_SAVE_FAILED (not saved in the database)" : "SAVED",
    form_type: FORM_LABELS[String(row.form_id)] ?? String(row.form_id ?? ""),
    sent_by: opts.channel,
    attempt: String(opts.attempt),
    environment: opts.environment,
    botcheck: "",
  };
  if (test) out.test_lead = "YES — fake test submission, do not contact";
  if (typeof row.email === "string" && row.email) out.replyto = row.email;
  for (const [key, label] of EMAIL_FIELDS) {
    const v = row[key];
    if (v === null || v === undefined || v === "") continue;
    out[label] = typeof v === "boolean" ? (v ? "yes" : "no") : String(v);
  }
  return out;
}

// ── Queue ──────────────────────────────────────────────────────────

/** A lead row as returned by whf_claim_lead_notifications. */
export type ClaimedLead = Record<string, unknown> & { lead_id: string; notification_attempts: number };

export interface NotificationStore {
  /** Lock leads whose notification is due (or one lead, by ID) for a few
   *  minutes so no other run sends them at the same time. */
  claim(opts: { leadId?: string; limit: number; force?: boolean; environment: string }): Promise<ClaimedLead[]>;
  /** Record one attempt; also updates the lead's status and next retry. */
  recordAttempt(a: {
    lead_id: string;
    kind: EmailKind;
    channel: EmailChannel;
    outcome: EmailOutcome;
    http_status: number | null;
    code: string;
    message: string;
    retryable: boolean;
    /** false while this same run is about to retry, so the lead stays locked. */
    release?: boolean;
  }): Promise<boolean>;
}

export interface NotifyDeps {
  store: NotificationStore;
  send: (payload: Record<string, string>) => Promise<SendResult>;
  environment: string;
  sleep?: (ms: number) => Promise<void>;
  log?: (line: string) => void;
}

const realSleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Send the notification for one claimed lead, with quick retries, and
 *  record every attempt. Returns the last outcome. */
export async function deliverClaimed(
  lead: ClaimedLead,
  deps: NotifyDeps,
  channel: EmailChannel,
  quickRetries: number[] = [],
): Promise<EmailOutcome> {
  const sleep = deps.sleep ?? realSleep;
  const log = deps.log ?? (() => {});
  let last: SendResult | null = null;
  for (let i = 0; i <= quickRetries.length; i++) {
    const attempt = Number(lead.notification_attempts ?? 0) + i + 1;
    const payload = buildEmailPayload(lead, { kind: "notification", environment: deps.environment, attempt, channel });
    last = await deps.send(payload);
    const retryNow =
      last.outcome !== "accepted" && last.retryable && last.outcome !== "rate_limited" && i < quickRetries.length;
    const recorded = await deps.store
      .recordAttempt({
        lead_id: lead.lead_id,
        kind: "notification",
        channel,
        outcome: last.outcome,
        http_status: last.httpStatus,
        code: last.code,
        message: last.message,
        retryable: last.retryable,
        release: !retryNow,
      })
      .catch(() => false);
    if (!recorded) log(`[lead-email-attempt-not-recorded] lead_id=${lead.lead_id} code=${last.code}`);
    log(`[lead-email] lead_id=${lead.lead_id} channel=${channel} attempt=${attempt} outcome=${last.outcome} code=${last.code}`);
    if (last.outcome === "accepted") return "accepted";
    // A 429 lasts about an hour, and a refused message won't change: stop
    // quick retries and leave it to the queue's schedule.
    if (!retryNow) break;
    await sleep(quickRetries[i]);
  }
  return last?.outcome ?? "failed";
}

/** Right after a lead is saved (runs after the response, on the server). */
export async function deliverLeadNotification(
  leadId: string,
  deps: NotifyDeps,
  channel: EmailChannel = "server",
  opts: { force?: boolean; quickRetries?: number[] } = {},
): Promise<EmailOutcome | "skipped"> {
  let claimed: ClaimedLead[] = [];
  try {
    claimed = await deps.store.claim({ leadId, limit: 1, force: opts.force, environment: deps.environment });
  } catch {
    (deps.log ?? (() => {}))(`[lead-email-claim-failed] lead_id=${leadId}`);
    return "skipped";
  }
  // Nothing to send: already accepted, or another run holds it right now.
  if (claimed.length === 0) return "skipped";
  return deliverClaimed(claimed[0], deps, channel, opts.quickRetries ?? QUICK_RETRY_DELAYS_MS);
}

/** Scheduled retry run: send every notification that is due. */
export async function processNotificationQueue(
  deps: NotifyDeps,
  limit = 20,
): Promise<{ claimed: number; accepted: number; notAccepted: number }> {
  const leads = await deps.store.claim({ limit, environment: deps.environment });
  let accepted = 0;
  for (const lead of leads) {
    const outcome = await deliverClaimed(lead, deps, "cron", []);
    if (outcome === "accepted") accepted++;
  }
  return { claimed: leads.length, accepted, notAccepted: leads.length - accepted };
}

/** Email mode: "server" only when explicitly switched on, after Web3Forms
 *  has been set up to accept server requests (see docs/lead-database.md). */
export function emailModeFromEnv(value: string | undefined): "server" | "browser" {
  return value?.trim().toLowerCase() === "server" ? "server" : "browser";
}
