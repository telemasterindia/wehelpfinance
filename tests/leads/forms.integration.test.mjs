// End-to-end tests of all five WeHelpFinance lead forms against a REAL
// Postgres database that has the PR 39 migration (whf_ objects) applied.
//
// What is real here: the browser submitter (submitLead / consultation
// lead), the /api/leads server logic (processLeadSubmission), the email
// payloads, the retry queue (notification.ts), and every whf_ database
// function, constraint, lock and view. What is faked: the network (fetch is
// routed in-process), Web3Forms (answers chosen per scenario) and GA4
// (window.gtag counts events). Fake leads only (@example.com, first name
// TEST); nothing leaves the machine.
//
// Needs a scratch database with Supabase-style roles and the migration:
//   LEADS_PG="-h /tmp/pgtest -p 54329 -U postgres -d whf_forms_test" node --test tests/leads/forms.integration.test.mjs
// Skipped when LEADS_PG is not set.
import { test, before } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import Module from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const PG = process.env.LEADS_PG;
const run = promisify(execFile);

const here = path.dirname(fileURLToPath(import.meta.url));
const build = path.resolve(here, "../../.leads-test-build");
const origResolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...rest) {
  if (request.startsWith("@/")) request = path.join(build, request.slice(2));
  return origResolve.call(this, request, ...rest);
};

const store = new Map();
globalThis.sessionStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};
const PAGE = "https://www.wehelpfinance.com/get-help";
globalThis.window = {
  location: { origin: "https://www.wehelpfinance.com", hostname: "www.wehelpfinance.com", pathname: "/get-help", search: "", href: PAGE },
  setTimeout,
  clearTimeout,
};
globalThis.document = { referrer: "" };

const require = createRequire(import.meta.url);
const { submitLead } = require(path.join(build, "lib/leads/submitLead.js"));
const { submitConsultationLead } = require(path.join(build, "lib/leads/consultationLead.js"));
const { trackLeadSuccess, sendGaEvent } = require(path.join(build, "lib/leads/leadAnalytics.js"));
const { processLeadSubmission } = require(path.join(build, "lib/leads/serverLead.js"));
const N = require(path.join(build, "lib/leads/notification.js"));

// ── Real database access (service_role, exactly like the server) ───
const pgArgs = PG ? PG.split(/\s+/) : [];
async function sql(query, { asOwner = false } = {}) {
  const full = (asOwner ? "" : "set role service_role; ") + query;
  const { stdout } = await run("psql", [...pgArgs, "-q", "-At", "-v", "ON_ERROR_STOP=1", "-c", full]);
  return stdout.trim();
}
const lit = (v) => (v === null || v === undefined ? "null" : `$q$${typeof v === "string" ? v : JSON.stringify(v)}$q$`);

const dbStore = {
  async submit(row) {
    const out = JSON.parse(await sql(`select whf_submit_lead(${lit(row)}::jsonb)`));
    if (out.status === "inserted" || out.status === "existing") {
      return { status: out.status, possibleDuplicate: out.possible_duplicate === true, notificationStatus: out.notification_status };
    }
    if (out.status === "rate_limited") return { status: "rate_limited" };
    return { status: "error", code: "db_unexpected_response" };
  },
  async recordFailure(f) {
    await sql(`insert into whf_lead_save_failures (lead_id, form_id, error_code, environment, backup_email)
               values (${lit(f.lead_id)}, ${lit(f.form_id)}, ${lit(f.error_code)}, ${lit(f.environment)}, ${lit(f.backup_email)})`);
  },
};
/** The save itself fails (e.g. timeout), but the database is reachable to record it. */
const failingSubmitStore = { ...dbStore, async submit() { return { status: "error", code: "db_timeout" }; } };
const notifyStore = {
  async claim({ leadId, limit, force, environment }) {
    const out = await sql(`select whf_claim_lead_notifications(${lit(environment)}, ${leadId ? lit(leadId) + "::uuid" : "null"}, ${limit}, ${force ? "true" : "false"})`);
    return out ? out.split("\n").map((l) => JSON.parse(l)) : [];
  },
  async recordAttempt(a) {
    const out = await sql(`select whf_record_lead_notification_attempt(${lit(a.lead_id)}::uuid, ${lit(a.kind)}, ${lit(a.channel)},
      ${lit(a.outcome)}, ${a.http_status ?? "null"}, ${lit(a.code)}, ${lit(a.message)}, ${a.retryable}, 'preview', ${a.release !== false})`);
    return out === "t";
  },
};

// ── In-process network ─────────────────────────────────────────────
const W3F = "https://api.web3forms.com/submit";
let S; // per-scenario state
function reset({ mode = "browser", store: st = dbStore, browserW3F = ["accepted"], serverW3F = ["accepted"], apiDown = false } = {}) {
  S = { mode, st, browserW3F: [...browserW3F], serverW3F: [...serverW3F], apiDown, browserEmails: [], serverEmails: [], after: [], ga: [] };
  globalThis.window.gtag = (_e, name, params) => {
    S.ga.push(name);
    params?.event_callback?.();
  };
}
const answer = (o) =>
  o === "accepted" ? { status: 200, body: { success: true, message: "Email sent successfully!" } }
  : o === "rate_limited" ? { status: 429, body: {} }
  : o === "refused" ? { status: 200, body: { success: false, message: "Invalid access key" } }
  : { status: 503, body: { success: false } };
const json = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });

async function serverSend(payload) {
  S.serverEmails.push(payload);
  const o = S.serverW3F.shift() ?? "accepted";
  if (o === "timeout") return { outcome: "unconfirmed", httpStatus: null, code: "w3f_timeout", message: "", retryable: true };
  const a = answer(o);
  return N.classifyWeb3FormsResponse(a.status, a.body);
}
const deps = () => ({ store: notifyStore, send: serverSend, environment: "preview", sleep: async () => {} });

globalThis.fetch = async (url, init = {}) => {
  const u = String(url);
  const body = init.body ? JSON.parse(init.body) : null;
  if (u === "/api/leads") {
    if (S.apiDown) throw new TypeError("Failed to fetch");
    const res = await processLeadSubmission(body, "preview", S.st, () => {}, {
      emailMode: S.mode,
      sendEmail: serverSend,
    });
    if (S.mode === "server" && res.body.saved === true) {
      const id = res.body.lead_id;
      S.after.push(() => N.deliverLeadNotification(id, deps(), "server"));
    }
    return json(res.httpStatus, res.body);
  }
  if (u === "/api/leads/email-result") {
    const status = body.status === "sent" ? "accepted" : body.status;
    await notifyStore.recordAttempt({ lead_id: body.lead_id, kind: body.kind, channel: "browser", outcome: status,
      http_status: null, code: `browser_${status}`, message: "", retryable: status !== "accepted" });
    return json(200, { ok: true });
  }
  if (u === W3F) {
    S.browserEmails.push(body);
    const o = S.browserW3F.shift() ?? "accepted";
    if (o === "timeout") throw new DOMException("timed out", "AbortError");
    const a = answer(o);
    return json(a.status, a.body);
  }
  throw new Error(`unexpected fetch ${u}`);
};
const settle = () => new Promise((x) => setTimeout(x, 250)); // let fire-and-forget reports land
const runAfter = async () => { const tasks = S.after.splice(0); await Promise.all(tasks.map((t) => t())); };

// ── The five forms, built exactly as their components build them ───
let seq = 0;
function uniq() {
  seq++;
  const id = crypto.randomUUID();
  return { id, phone: `2125${String(550000 + (seq % 10000)).padStart(6, "0")}`, email: `test.${seq}.${Date.now() % 1e6}@example.com` };
}
const FORMS = {
  main_lead_form: {
    lead: true,
    async submit(u, bad) {
      return submitLead(
        { first_name: "TEST", last_name: "Lead", phone: bad ? "555-123-4567" : u.phone, email: u.email, category: "Debt Relief",
          qualifier: "$20,000 - $29,999", debt_amount: "$20,000 - $29,999", loan_amount: "", tax_debt: "", credit_score: "Fair",
          employment: "Employed", irs_notice: "", state: "TX", in_collections: "", notes: "", source_tool: "get_help_direct" },
        { formId: "main_lead_form", leadId: u.id, subject: "New Debt Relief Lead - TX - $20,000 - $29,999",
          includeConsent: true, consentGiven: true, emailRetryDelaysMs: [0, 0] },
      );
    },
    ga: (r) => trackLeadSuccess({ formId: "main_lead_form", leadId: r.leadId, leadType: "debt-relief", leadState: "TX" }),
  },
  city_guide_form: {
    lead: true,
    async submit(u, bad) {
      return submitLead(
        { first_name: "TEST", last_name: "", phone: u.phone, email: bad ? "test@invalid" : u.email, category: "Debt Relief",
          qualifier: "$10,000 - $19,999", debt_amount: "$10,000 - $19,999", loan_amount: "", tax_debt: "", credit_score: "Good",
          employment: "Employed", irs_notice: "", state: "TX", in_collections: "", notes: "", source_tool: "city_dallas" },
        { formId: "city_guide_form", leadId: u.id, subject: "New Debt Relief Lead - Dallas, TX - $10,000 - $19,999",
          includeConsent: true, consentGiven: true, emailRetryDelaysMs: [0, 0] },
      );
    },
    ga: (r) => trackLeadSuccess({ formId: "city_guide_form", leadId: r.leadId, leadType: "debt-relief", leadState: "TX" }),
  },
  inline_consultation_card: {
    lead: true,
    async submit(u, bad) {
      const r = await submitConsultationLead(
        { fullName: "TEST Lead", firstName: "TEST", lastName: "Lead", phone: bad ? "123" : u.phone, email: u.email, state: "CA",
          consentGiven: true, honeypot: "", leadId: u.id },
        { toolName: "Debt Payoff Calculator", source: "inline_consultation_card", category: "debt-relief" },
        "inline_consultation_card",
      );
      return { ...r, kind: r.unconfirmed ? "unconfirmed" : r.ok ? undefined : "invalid" };
    },
    ga: (r) => trackLeadSuccess({ formId: "inline_consultation_card", leadId: r.leadId }),
  },
  report_consultation_popup: {
    lead: true,
    async submit(u, bad) {
      const r = await submitConsultationLead(
        { fullName: bad ? "" : "TEST Lead", phone: u.phone, email: u.email, consentGiven: true, honeypot: "", leadId: u.id },
        { toolName: "Budget Report", source: "financial_consultation_modal", reportGenerated: true },
        "report_consultation_popup",
      );
      return { ...r, kind: r.unconfirmed ? "unconfirmed" : r.ok ? undefined : "invalid" };
    },
    ga: (r) => trackLeadSuccess({ formId: "report_consultation_popup", leadId: r.leadId }),
  },
  contact_form: {
    lead: false,
    async submit(u, bad) {
      return submitLead(
        { name: "TEST Contact", full_name: "TEST Contact", email: bad ? "nope" : u.email, phone: "", message: "Test message, please ignore" },
        { formId: "contact_form", leadId: u.id, subject: "Contact Form — WeHelpFinance — TEST Contact", fromName: "WeHelpFinance Contact",
          emailRetryDelaysMs: [0, 0] },
      );
    },
    // The contact form is not a lead form: it sends contact_form_submit, never generate_lead.
    ga: (r) => sendGaEvent("contact_form_submit", { form_id: "contact_form", lead_id: r.leadId }),
  },
};
/** What each component does after the submit resolves. */
async function afterSubmit(form, r) {
  if (r.ok && !r.suppressed) await FORMS[form].ga(r);
}
const leadRow = async (id) => {
  const out = await sql(`select to_jsonb(l) from whf_leads l where lead_id = ${lit(id)}::uuid`, { asOwner: true });
  return out ? JSON.parse(out) : null;
};
const attempts = (id) => sql(`select string_agg(channel || ':' || outcome, ',' order by id) from whf_lead_notification_attempts where lead_id = ${lit(id)}::uuid`, { asOwner: true });
const attention = (id) => sql(`select issue from whf_lead_attention where lead_id = ${lit(id)}::uuid`, { asOwner: true });
const countRows = (id) => sql(`select count(*) from whf_leads where lead_id = ${lit(id)}::uuid`, { asOwner: true });
const generateLeads = () => S.ga.filter((e) => e === "generate_lead").length;

before(async () => {
  if (!PG) return;
  await sql("select 1", { asOwner: true });
});

for (const form of Object.keys(FORMS)) {
  const F = FORMS[form];
  const t = (name, fn) => test(`${form}: ${name}`, { skip: !PG && "LEADS_PG not set" }, fn);

  t("valid submission, browser email mode: row saved, one email accepted, consent stored, GA once", async () => {
    reset({ mode: "browser" });
    const u = uniq();
    const r = await F.submit(u);
    await afterSubmit(form, r);
    await settle();
    assert.equal(r.ok, true);
    const row = await leadRow(u.id);
    assert.equal(row.form_id, form);
    assert.equal(row.page_url, PAGE);
    assert.equal(S.browserEmails.length, 1);
    assert.equal(S.browserEmails[0].database_status, "SAVED");
    assert.match(S.browserEmails[0].subject, /^\[TEST — not a real lead\]/);
    assert.equal(row.notification_status, "accepted");
    assert.equal(await attempts(u.id), "browser:accepted");
    if (F.lead) {
      assert.equal(row.consent_given, true);
      assert.equal(row.consent_version, "v1");
      assert.ok(row.consent_text.length > 50 && row.consent_at);
      assert.equal(generateLeads(), 1);
    } else {
      assert.equal(row.consent_given, false);
      assert.equal(generateLeads(), 0);
      assert.deepEqual(S.ga, ["contact_form_submit"]);
    }
  });

  t("valid submission, server email mode: browser sends nothing, server email accepted after the response", async () => {
    reset({ mode: "server" });
    const u = uniq();
    const r = await F.submit(u);
    await afterSubmit(form, r);
    assert.equal(r.ok, true);
    assert.equal(S.browserEmails.length, 0);
    await runAfter();
    assert.equal(S.serverEmails.length, 1);
    assert.equal(S.serverEmails[0]["Lead ID"], u.id);
    assert.equal(S.serverEmails[0]["Source page"], PAGE);
    if (F.lead) assert.ok(S.serverEmails[0]["Consent text shown"].length > 50);
    assert.equal((await leadRow(u.id)).notification_status, "accepted");
    assert.equal(await attempts(u.id), "server:accepted");
    assert.equal(generateLeads(), F.lead ? 1 : 0);
  });

  t("invalid submission: refused with a field message, nothing saved, no email, no GA", async () => {
    reset({ mode: "browser" });
    const u = uniq();
    const r = await F.submit(u, true);
    await afterSubmit(form, r);
    assert.equal(r.ok, false);
    assert.equal(r.kind, "invalid");
    assert.equal(await countRows(u.id), "0");
    assert.equal(S.browserEmails.length + S.serverEmails.length, 0);
    assert.equal(S.ga.length, 0);
  });

  t("database failure, browser mode: DATABASE_SAVE_FAILED backup email, failure listed, call-us message, no GA; admin recovers it", async () => {
    reset({ mode: "browser", store: failingSubmitStore });
    const u = uniq();
    const r = await F.submit(u);
    await afterSubmit(form, r);
    await settle();
    assert.equal(r.ok, false);
    assert.equal(r.kind === "unconfirmed" || r.unconfirmed === true, true);
    assert.match(r.error, /\(718\) 360-4806/);
    assert.match(S.browserEmails[0].subject, /DATABASE_SAVE_FAILED/);
    assert.equal(await countRows(u.id), "0");
    assert.equal(await attention(u.id), "save_failed");
    assert.equal(S.ga.length, 0);
    const fields = { lead_id: u.id, form_id: form, email: u.email, environment: "preview",
      ...(F.lead ? { first_name: "TEST", last_name: "Lead", full_name: "TEST Lead", phone: u.phone, state: "TX",
                     consent_given: true, consent_version: "v1", consent_text: "copied from the backup email" }
                 : { full_name: "TEST Contact", message: "Test" }) };
    const rec = JSON.parse(await sql(`select whf_lead_admin.recover_backup_lead(${lit(fields)}::jsonb)`, { asOwner: true }));
    assert.equal(rec.status, "inserted");
    assert.equal((await leadRow(u.id)).recovered_from_backup, true);
    assert.equal(await attention(u.id), "");
  });

  t("database failure, server mode: server sends the backup; browser sends no second copy", async () => {
    reset({ mode: "server", store: failingSubmitStore });
    const u = uniq();
    const r = await F.submit(u);
    assert.equal(r.ok, false);
    assert.equal(S.serverEmails.length, 1);
    assert.match(S.serverEmails[0].subject, /DATABASE_SAVE_FAILED/);
    assert.equal(S.browserEmails.length, 0);
    assert.equal(await attention(u.id), "save_failed");
  });

  t("email failure, browser mode: lead kept, failure recorded, shown as email_failed, admin can mark it handled", async () => {
    reset({ mode: "browser", browserW3F: ["failed", "failed", "failed"] });
    const u = uniq();
    const r = await F.submit(u);
    await afterSubmit(form, r);
    await settle();
    assert.equal(r.ok, true, "lead is saved, so the visitor sees success");
    assert.equal(S.browserEmails.length, 3, "retried twice");
    assert.equal((await leadRow(u.id)).notification_status, "failed");
    assert.equal(await attention(u.id), "email_failed");
    assert.equal(await sql(`select whf_lead_admin.mark_lead_handled(${lit(u.id)}::uuid, 'called')`, { asOwner: true }), "t");
    assert.equal(await attention(u.id), "");
  });

  t("email failure, server mode: quick retries fail, the queue retries later and it is accepted, then never resent", async () => {
    reset({ mode: "server", serverW3F: ["failed", "failed", "failed", "accepted"] });
    const u = uniq();
    await F.submit(u);
    await runAfter();
    assert.equal((await leadRow(u.id)).notification_status, "failed");
    assert.equal(await attention(u.id), "email_retrying");
    await sql(`update whf_leads set notification_next_at = now() - interval '1 second' where lead_id = ${lit(u.id)}::uuid`, { asOwner: true });
    await N.processNotificationQueue(deps());
    assert.equal((await leadRow(u.id)).notification_status, "accepted");
    assert.equal(await attempts(u.id), "server:failed,server:failed,server:failed,cron:accepted");
    await N.processNotificationQueue(deps());
    // (The queue may also pick up other test leads left pending; count this one.)
    assert.equal(S.serverEmails.filter((p) => p["Lead ID"] === u.id).length, 4);
  });

  t("duplicate submission: same lead resent after success keeps one row and sends no second email", async () => {
    reset({ mode: "browser" });
    const u = uniq();
    const r1 = await F.submit(u);
    await afterSubmit(form, r1);
    await settle();
    const r2 = await F.submit(u);
    await afterSubmit(form, r2);
    assert.equal(r2.ok, true);
    assert.equal(await countRows(u.id), "1");
    assert.equal(S.browserEmails.length, 1);
    assert.equal(generateLeads(), F.lead ? 1 : 0, "generate_lead once per lead_id");
  });

  t("double click, server mode: two simultaneous submits, one row, one email", async () => {
    reset({ mode: "server" });
    const u = uniq();
    await Promise.all([F.submit(u), F.submit(u)]);
    await runAfter();
    assert.equal(await countRows(u.id), "1");
    assert.equal(S.serverEmails.length, 1);
  });

  t("tab closed right after submit, server mode: email still sent (after the response, or by the queue if that never ran)", async () => {
    reset({ mode: "server" });
    const u = uniq();
    void F.submit(u); // the page goes away; nobody reads the answer
    await new Promise((x) => setTimeout(x, 300));
    await runAfter();
    assert.equal((await leadRow(u.id)).notification_status, "accepted");
    // Worse case: the server stopped before its after-response send.
    reset({ mode: "server" });
    const v = uniq();
    void F.submit(v);
    await new Promise((x) => setTimeout(x, 300));
    S.after.splice(0); // dropped
    assert.equal((await leadRow(v.id)).notification_status, "pending");
    await sql(`update whf_leads set created_at = now() - interval '5 minutes' where lead_id = ${lit(v.id)}::uuid`, { asOwner: true });
    await N.processNotificationQueue(deps());
    assert.equal((await leadRow(v.id)).notification_status, "accepted");
  });

  t("tab closed right after submit, browser mode: lead saved but no email; it surfaces as email_unconfirmed", async () => {
    reset({ mode: "browser" });
    const u = uniq();
    // Only the keepalive save reaches the server; the page is gone before it can email.
    const saved = await processLeadSubmission(
      { lead_id: u.id, form_id: form, email: u.email, phone: F.lead ? u.phone : "", first_name: "TEST", last_name: "Lead",
        full_name: "TEST Lead", state: "TX", message: "Test", consent_given: F.lead, consent_version: "v1" },
      "preview", dbStore);
    assert.equal(saved.body.saved, true);
    await sql(`update whf_leads set created_at = now() - interval '20 minutes' where lead_id = ${lit(u.id)}::uuid`, { asOwner: true });
    assert.equal(await attention(u.id), "email_unconfirmed");
  });

  t("network timeout: Web3Forms times out once then accepts; recorded as unconfirmed then accepted", async () => {
    reset({ mode: "server", serverW3F: ["timeout", "accepted"] });
    const u = uniq();
    await F.submit(u);
    await runAfter();
    assert.equal(await attempts(u.id), "server:unconfirmed,server:accepted");
    reset({ mode: "browser", browserW3F: ["timeout", "accepted"] });
    const v = uniq();
    const r = await F.submit(v);
    await settle();
    assert.equal(r.ok, true);
    assert.equal(S.browserEmails.length, 2);
    assert.equal((await leadRow(v.id)).notification_status, "accepted");
  });

  t("network lost before the server answers, then the visitor retries: one row, GA only after the confirmed save", async () => {
    reset({ mode: "browser", apiDown: true });
    const u = uniq();
    const r1 = await F.submit(u);
    await afterSubmit(form, r1);
    assert.equal(r1.ok, false);
    assert.equal(S.ga.length, 0, "no conversion while the save is unconfirmed");
    S.apiDown = false;
    const r2 = await F.submit(u);
    await afterSubmit(form, r2);
    assert.equal(r2.ok, true);
    assert.equal(await countRows(u.id), "1");
    assert.equal(generateLeads(), F.lead ? 1 : 0);
  });
}
