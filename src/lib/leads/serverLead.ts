// src/lib/leads/serverLead.ts
//
// Server-side handling of one lead submission (used by app/api/leads).
// Kept free of Next.js imports so it can be unit-tested with plain Node.
//
// Rules (Dec 2026 form audit, fix 2, and Amit's Dec 20 requirements):
// • Every field is validated again here; the browser's checks are not trusted.
// • Lead forms must carry consent; the stored text comes from the server's
//   own CONSENT_TEXT_BY_VERSION, never from the request.
// • "saved: true" is returned ONLY when the database confirms the row
//   (inserted now, or already there from an earlier try of the same lead_id).
// • Nothing here ever logs or returns a name, email, phone or note.

import { CONSENT_TEXT_BY_VERSION } from "./consent";
import { normalizePhone, validateEmail, validateName, validatePhone } from "./validation";
import { buildEmailPayload, type SendResult } from "./notification";

export const FORM_IDS = [
  "main_lead_form",
  "city_guide_form",
  "inline_consultation_card",
  "report_consultation_popup",
  "contact_form",
] as const;
export type FormId = (typeof FORM_IDS)[number];

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const STATE_RE = /^[A-Z]{2}$/;

/** Text fields accepted from the browser, with their maximum length. */
const TEXT_LIMITS: Record<string, number> = {
  category: 40,
  lead_type: 60,
  first_name: 80,
  last_name: 80,
  full_name: 160,
  debt_amount: 40,
  loan_amount: 40,
  tax_debt: 40,
  credit_score: 40,
  employment: 40,
  irs_notice: 20,
  in_collections: 20,
  notes: 500,
  message: 5000,
  tool_name: 80,
  source_tool: 120,
  lead_source: 120,
  page_url: 2000,
  page_type: 40,
  landing_page: 2000,
  referrer: 2000,
  utm_source: 200,
  utm_medium: 200,
  utm_campaign: 200,
  utm_term: 200,
  utm_content: 200,
  gclid: 300,
  fbclid: 300,
};
const BOOL_FIELDS = ["report_generated", "report_printed", "report_downloaded"];

export type StoreResult =
  | { status: "inserted" | "existing"; possibleDuplicate: boolean; notificationStatus?: string }
  | { status: "rate_limited" }
  | { status: "error"; code: string };

export interface LeadStore {
  submit(row: Record<string, unknown>): Promise<StoreResult>;
  recordFailure(f: {
    lead_id: string;
    form_id: string;
    error_code: string;
    environment: string;
    backup_email: "accepted" | "failed" | "rate_limited" | "unconfirmed" | "unknown";
  }): Promise<void>;
}

export interface SubmissionOptions {
  /** "server": this server sends the email (after the response for a saved
   *  lead; before it, as a backup, when the save fails). "browser": the
   *  visitor's browser sends it, as before. */
  emailMode?: "server" | "browser";
  /** Sends one Web3Forms email from the server. Needed for emailMode "server". */
  sendEmail?: (payload: Record<string, string>) => Promise<SendResult>;
}

export type LeadResponse = { httpStatus: number; body: Record<string, unknown> };

/** Error codes the browser may see. None contains submitted data. */
export type LeadErrorCode =
  | "invalid_request"
  | "invalid_field"
  | "consent_required"
  | "rate_limited"
  | "storage_unavailable";

function fail(httpStatus: number, code: LeadErrorCode, extra: Record<string, unknown> = {}): LeadResponse {
  return { httpStatus, body: { ok: false, saved: false, code, ...extra } };
}

function str(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

/** Validate and normalise a request body into a database row, or return
 *  the reason it was refused (a field NAME only, never its value). */
export function buildLeadRow(
  body: unknown,
  environment: string,
): { ok: true; row: Record<string, unknown>; leadId: string; formId: FormId } | { ok: false; res: LeadResponse } {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, res: fail(400, "invalid_request") };
  }
  const b = body as Record<string, unknown>;
  const leadId = str(b.lead_id).toLowerCase();
  const formId = str(b.form_id) as FormId;
  if (!UUID_RE.test(leadId) || !FORM_IDS.includes(formId)) {
    return { ok: false, res: fail(400, "invalid_request") };
  }
  const isContact = formId === "contact_form";

  const email = str(b.email).toLowerCase();
  if (validateEmail(email)) return { ok: false, res: fail(400, "invalid_field", { field: "email" }) };

  const phoneRaw = str(b.phone);
  let phone: string | null = null;
  if (phoneRaw || !isContact) {
    if (validatePhone(phoneRaw)) return { ok: false, res: fail(400, "invalid_field", { field: "phone" }) };
    phone = normalizePhone(phoneRaw);
  }

  // Name rules per form, matching what each form asks for.
  const nameChecks: [string, "first name" | "last name" | "full name"][] =
    formId === "main_lead_form" || formId === "inline_consultation_card"
      ? [["first_name", "first name"], ["last_name", "last name"]]
      : formId === "city_guide_form"
        ? [["first_name", "first name"]]
        : [["full_name", "full name"]];
  for (const [key, label] of nameChecks) {
    if (validateName(str(b[key]), label)) return { ok: false, res: fail(400, "invalid_field", { field: key }) };
  }

  const state = str(b.state).toUpperCase();
  if (state && !STATE_RE.test(state)) return { ok: false, res: fail(400, "invalid_field", { field: "state" }) };
  if (formId === "inline_consultation_card" && !state) {
    return { ok: false, res: fail(400, "invalid_field", { field: "state" }) };
  }
  if (isContact && !str(b.message)) return { ok: false, res: fail(400, "invalid_field", { field: "message" }) };

  const row: Record<string, unknown> = {
    lead_id: leadId,
    form_id: formId,
    environment,
    email,
    phone,
    state: state || null,
  };
  for (const [key, max] of Object.entries(TEXT_LIMITS)) {
    const v = str(b[key]);
    if (v.length > max) return { ok: false, res: fail(400, "invalid_field", { field: key }) };
    row[key] = v || null;
  }
  // Email subject the form chose (e.g. includes the city). One line only.
  const subject = str(b.email_subject).replace(/[\r\n\t]+/g, " ").slice(0, 200);
  row.notification_subject = subject || null;
  for (const key of BOOL_FIELDS) {
    if (typeof b[key] === "boolean") row[key] = b[key];
  }

  if (!isContact) {
    const version = str(b.consent_version);
    const text = CONSENT_TEXT_BY_VERSION[version];
    if (b.consent_given !== true || !text) return { ok: false, res: fail(400, "consent_required") };
    row.consent_given = true;
    row.consent_version = version;
    row.consent_text = text; // from the server, never from the request
  } else {
    row.consent_given = false;
  }
  return { ok: true, row, leadId, formId };
}

/** Full handling of one submission. `store` talks to the database. */
export async function processLeadSubmission(
  body: unknown,
  environment: string,
  store: LeadStore | null,
  log: (line: string) => void = () => {},
  options: SubmissionOptions = {},
): Promise<LeadResponse> {
  const emailMode = options.emailMode === "server" && options.sendEmail ? "server" : "browser";
  // Honeypot: bots get the normal success shape, nothing is saved.
  if (body && typeof body === "object" && str((body as Record<string, unknown>).honeypot) !== "") {
    return { httpStatus: 200, body: { ok: true, saved: false, suppressed: true } };
  }

  const built = buildLeadRow(body, environment);
  if (!built.ok) return built.res;
  const { row, leadId, formId } = built;

  /** The save failed: in server mode, send the DATABASE_SAVE_FAILED backup
   *  email from here, so it doesn't depend on the visitor's browser. */
  const sendBackup = async (): Promise<SendResult["outcome"] | "not_sent"> => {
    if (emailMode !== "server" || !options.sendEmail) return "not_sent";
    const now = new Date().toISOString();
    const copy = { ...row, created_at: now, consent_at: row.consent_given ? now : null };
    const r = await options.sendEmail(buildEmailPayload(copy, { kind: "backup", environment, attempt: 1, channel: "server" }));
    log(`[lead-backup-email] lead_id=${leadId} form_id=${formId} outcome=${r.outcome} code=${r.code}`);
    return r.outcome;
  };
  const failed = async (code: string): Promise<LeadResponse> => {
    log(`[lead-save-failed] lead_id=${leadId} form_id=${formId} code=${code}`);
    const backup = await sendBackup();
    if (store) {
      try {
        await store.recordFailure({
          lead_id: leadId,
          form_id: formId,
          error_code: code,
          environment,
          backup_email: backup === "not_sent" ? "unknown" : backup,
        });
      } catch {
        log(`[lead-failure-record-failed] lead_id=${leadId}`);
      }
    }
    // backup_email tells the browser whether it still needs to send its own
    // backup copy ("accepted": no; anything else: yes).
    return fail(503, "storage_unavailable", { lead_id: leadId, email_mode: emailMode, backup_email: backup });
  };

  if (!store) return failed("storage_unconfigured");

  let result: StoreResult;
  try {
    result = await store.submit(row);
  } catch {
    result = { status: "error", code: "store_exception" };
  }

  if (result.status === "inserted" || result.status === "existing") {
    return {
      httpStatus: 200,
      body: {
        ok: true,
        saved: true,
        lead_id: leadId,
        already_saved: result.status === "existing",
        possible_duplicate: result.possibleDuplicate,
        email_mode: emailMode,
        // A retry of a lead whose email Web3Forms already accepted: the
        // browser must not send a second copy.
        email_already_accepted: result.status === "existing" && result.notificationStatus === "accepted",
      },
    };
  }
  if (result.status === "rate_limited") {
    log(`[lead-rate-limited] lead_id=${leadId} form_id=${formId}`);
    return fail(429, "rate_limited", { lead_id: leadId });
  }

  return failed(result.status === "error" ? result.code : "unexpected");
}
