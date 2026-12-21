// Tests for server-side lead emails (src/lib/leads/notification.ts) and
// server email mode in /api/leads (processLeadSubmission).
// Run: npm run test:leads. Fake values only; no network, no database.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const n = require("../../.leads-test-build/lib/leads/notification.js");
const { processLeadSubmission } = require("../../.leads-test-build/lib/leads/serverLead.js");

const LEAD = "0b7e1c2d-3f4a-4b5c-8d6e-7f8091a2b3c4";

// ── Web3Forms answers ─────────────────────────────────────────────
test("Web3Forms answers are classified: only 200 + success:true is accepted", () => {
  const c = n.classifyWeb3FormsResponse;
  assert.equal(c(200, { success: true, message: "Email sent successfully!" }).outcome, "accepted");
  const refused = c(200, { success: false, message: "Invalid access key" });
  assert.equal(refused.outcome, "failed");
  assert.equal(refused.retryable, false);
  assert.deepEqual([c(429, {}).outcome, c(429, {}).retryable], ["rate_limited", true]);
  assert.deepEqual([c(403, {}).outcome, c(403, {}).code, c(403, {}).retryable], ["failed", "w3f_403", true]);
  assert.deepEqual([c(502, null).outcome, c(502, null).retryable], ["failed", true]);
  assert.deepEqual([c(400, {}).outcome, c(400, {}).retryable], ["failed", false]);
});

test("timeout is 'unconfirmed' (may have been accepted); network error is 'failed'; both retried", async () => {
  const hang = (_u, init) =>
    new Promise((_r, rej) => init.signal.addEventListener("abort", () => rej(Object.assign(new Error("a"), { name: "AbortError" }))));
  const t = await n.sendWeb3Forms({ subject: "x" }, { accessKey: "k", fetchImpl: hang, timeoutMs: 20 });
  assert.deepEqual([t.outcome, t.code, t.retryable], ["unconfirmed", "w3f_timeout", true]);
  const down = async () => {
    throw new TypeError("fetch failed");
  };
  const d = await n.sendWeb3Forms({ subject: "x" }, { accessKey: "k", fetchImpl: down });
  assert.deepEqual([d.outcome, d.code, d.retryable], ["failed", "w3f_network", true]);
  const nokey = await n.sendWeb3Forms({ subject: "x" }, { accessKey: "" });
  assert.equal(nokey.code, "w3f_no_key");
});

test("provider message stored without anything that looks like an email or phone", () => {
  const s = n.sanitizeProviderMessage("Blocked test.lead@example.com from 212-555-0142\nretry");
  assert.ok(!s.includes("@") && !s.includes("555"), s);
  assert.ok(s.length <= 160);
});

// ── Email content for all five forms ─────────────────────────────
const consent = {
  consent_given: true,
  consent_version: "v1",
  consent_text: "TEST CONSENT TEXT",
  consent_at: "2026-12-20T10:00:00.000Z",
};
const rows = {
  main_lead_form: { first_name: "TEST", last_name: "Lead", category: "Debt Relief", state: "TX", debt_amount: "$20k-$30k", ...consent },
  city_guide_form: { first_name: "TEST", state: "TX", debt_amount: "$10k-$20k", source_tool: "city_dallas", notification_subject: "New Debt Relief Lead - Dallas, TX - $10k-$20k", ...consent },
  inline_consultation_card: { first_name: "TEST", last_name: "Lead", full_name: "TEST Lead", state: "CA", tool_name: "Debt Calculator", ...consent },
  report_consultation_popup: { full_name: "TEST Lead", tool_name: "Budget Report", report_generated: true, ...consent },
  contact_form: { full_name: "TEST Contact", message: "Test message", consent_given: false },
};
for (const [form, extra] of Object.entries(rows)) {
  test(`${form}: email carries every detail, source page, form type, time, lead ID and consent`, () => {
    const row = {
      lead_id: LEAD,
      form_id: form,
      email: "test.lead@example.com",
      phone: form === "contact_form" ? null : "2125550142",
      page_url: "https://www.wehelpfinance.com/debt-settlement/dallas",
      landing_page: "https://www.wehelpfinance.com/",
      utm_source: "google",
      created_at: "2026-12-20T10:00:00.000Z",
      ...extra,
    };
    const p = n.buildEmailPayload(row, { kind: "notification", environment: "production", attempt: 1, channel: "server" });
    assert.equal(p["Lead ID"], LEAD);
    assert.equal(p["Source page"], row.page_url);
    assert.equal(p["Submitted at (UTC)"], row.created_at);
    assert.equal(p.database_status, "SAVED");
    assert.ok(p.form_type.length > 3);
    assert.equal(p.replyto, row.email);
    assert.equal(p.Email, row.email);
    assert.equal(p.utm_source, "google");
    if (form === "contact_form") {
      assert.equal(p["Consent given"], "no");
      assert.equal(p.Message, "Test message");
      assert.equal(p.from_name, "WeHelpFinance Contact");
    } else {
      assert.equal(p.Phone, "2125550142");
      assert.equal(p["Consent given"], "yes");
      assert.equal(p["Consent text shown"], "TEST CONSENT TEXT");
      assert.equal(p["Consent version"], "v1");
      assert.equal(p["Consent time (UTC)"], consent.consent_at);
    }
    for (const [k, v] of Object.entries(extra)) {
      if (k.startsWith("consent") || k === "notification_subject") continue;
      assert.ok(Object.values(p).includes(typeof v === "boolean" ? (v ? "yes" : "no") : v), `${k} missing`);
    }
    // Fake test lead: clearly marked so nobody treats it as a prospect.
    assert.match(p.subject, /^\[TEST — not a real lead\] /);
    assert.match(p.test_lead, /do not contact/);
    if (form === "city_guide_form") assert.match(p.subject, /Dallas, TX/);
  });
}

test("backup email: subject starts DATABASE_SAVE_FAILED after the test marker, status says not saved", () => {
  const p = n.buildEmailPayload(
    { lead_id: LEAD, form_id: "main_lead_form", email: "a@example.com", first_name: "TEST" },
    { kind: "backup", environment: "production", attempt: 1, channel: "server" },
  );
  assert.match(p.subject, /^\[TEST — not a real lead\] DATABASE_SAVE_FAILED — /);
  assert.match(p.database_status, /^DATABASE_SAVE_FAILED/);
  assert.equal(p["Lead ID"], LEAD);
});

test("real production lead: no test marker; preview lead always marked", () => {
  const row = { lead_id: LEAD, form_id: "main_lead_form", email: "someone@gmail.com", first_name: "Maria", state: "TX", category: "Debt Relief" };
  const prod = n.buildEmailPayload(row, { kind: "notification", environment: "production", attempt: 1, channel: "server" });
  assert.equal(prod.subject, "New Debt Relief Lead - TX");
  assert.equal(prod.test_lead, undefined);
  const prev = n.buildEmailPayload(row, { kind: "notification", environment: "preview", attempt: 1, channel: "server" });
  assert.match(prev.subject, /^\[TEST/);
});

test("subject from the form is one line only (no header injection)", () => {
  const p = n.buildEmailPayload(
    { lead_id: LEAD, form_id: "contact_form", email: "a@example.com", notification_subject: "Hi\r\nBcc: x@y.z" },
    { kind: "notification", environment: "production", attempt: 1, channel: "server" },
  );
  assert.ok(!/[\r\n]/.test(p.subject));
});

// ── Queue behaviour with a memory store that mimics the SQL rules ──
function memoryQueue() {
  const leads = new Map();
  const attempts = [];
  const now = () => Date.now();
  return {
    leads,
    attempts,
    add(id, extra = {}) {
      leads.set(id, { lead_id: id, form_id: "main_lead_form", email: "q@example.com", first_name: "TEST", status: "pending", notification_attempts: 0, max: 6, next: null, lock: 0, created: now() - 5 * 60_000, ...extra });
    },
    async claim({ leadId, limit, force }) {
      const out = [];
      for (const l of leads.values()) {
        if (out.length >= limit) break;
        if (leadId && l.lead_id !== leadId) continue;
        if (l.status === "accepted" || l.lock > now()) continue;
        const due = (l.next !== null && l.next <= now()) || (l.status === "pending" && (leadId || l.created < now() - 3 * 60_000));
        if (!(force && leadId) && !(l.notification_attempts < l.max && due)) continue;
        l.lock = now() + 180_000;
        out.push({ ...l });
      }
      return out;
    },
    async recordAttempt(a) {
      const l = leads.get(a.lead_id);
      if (!l) return false;
      attempts.push(a);
      l.notification_attempts++;
      if (l.status !== "accepted") l.status = a.outcome;
      if (a.outcome === "accepted") l.lock = 0;
      l.next = a.outcome === "accepted" || !a.retryable || l.notification_attempts >= l.max ? null : now() + 60_000;
      return true;
    },
  };
}
const answers = (...list) => {
  const sent = [];
  const send = async (payload) => {
    sent.push(payload);
    const o = list.shift() ?? "accepted";
    return { outcome: o, httpStatus: o === "accepted" ? 200 : 503, code: `t_${o}`, message: "", retryable: o !== "refused" };
  };
  return { sent, send };
};
const noSleep = { calls: [], sleep(ms) { this.calls.push(ms); return Promise.resolve(); } };

test("server send right after save: fails twice, third try accepted; 3 attempts recorded", async () => {
  const q = memoryQueue();
  q.add(LEAD, { created: Date.now() });
  const a = answers("failed", "unconfirmed", "accepted");
  const sleeps = [];
  const r = await n.deliverLeadNotification(LEAD, { store: q, send: a.send, environment: "preview", sleep: async (ms) => sleeps.push(ms) });
  assert.equal(r, "accepted");
  assert.equal(a.sent.length, 3);
  assert.deepEqual(q.attempts.map((x) => x.outcome), ["failed", "unconfirmed", "accepted"]);
  assert.deepEqual(sleeps, [1000, 3000]);
  assert.deepEqual(a.sent.map((p) => p.attempt), ["1", "2", "3"]);
  assert.equal(q.leads.get(LEAD).status, "accepted");
});

test("Web3Forms 429 during the first send: no quick retries, left to the queue", async () => {
  const q = memoryQueue();
  q.add(LEAD);
  const a = answers("rate_limited");
  const r = await n.deliverLeadNotification(LEAD, { store: q, send: a.send, environment: "preview", sleep: async () => {} });
  assert.equal(r, "rate_limited");
  assert.equal(a.sent.length, 1);
});

test("browser closed, after() never ran: the scheduled run still sends the email", async () => {
  const q = memoryQueue();
  q.add(LEAD); // saved 5 minutes ago, still pending, nobody sent it
  const a = answers("accepted");
  const r = await n.processNotificationQueue({ store: q, send: a.send, environment: "preview" });
  assert.deepEqual(r, { claimed: 1, accepted: 1, notAccepted: 0 });
  assert.equal(q.attempts[0].channel, "cron");
});

test("email failed after save: retried by the queue until accepted, never sent again after", async () => {
  const q = memoryQueue();
  q.add(LEAD, { created: Date.now() });
  const a = answers("failed", "failed", "failed", "accepted");
  await n.deliverLeadNotification(LEAD, { store: q, send: a.send, environment: "preview", sleep: async () => {} });
  assert.equal(q.leads.get(LEAD).status, "failed");
  q.leads.get(LEAD).next = Date.now() - 1; // retry time reached
  q.leads.get(LEAD).lock = 0;
  await n.processNotificationQueue({ store: q, send: a.send, environment: "preview" });
  assert.equal(q.leads.get(LEAD).status, "accepted");
  const again = await n.processNotificationQueue({ store: q, send: a.send, environment: "preview" });
  assert.equal(again.claimed, 0);
  assert.equal(a.sent.length, 4);
});

test("two runs at once (after() and the queue, or a double submit): one email", async () => {
  const q = memoryQueue();
  q.add(LEAD);
  const a = answers("accepted", "accepted");
  const deps = { store: q, send: a.send, environment: "preview", sleep: async () => {} };
  await Promise.all([n.deliverLeadNotification(LEAD, deps), n.processNotificationQueue(deps), n.deliverLeadNotification(LEAD, deps)]);
  assert.equal(a.sent.length, 1);
});

test("refused message (not retryable): one try, no retry scheduled; admin force resend works", async () => {
  const q = memoryQueue();
  q.add(LEAD, { created: Date.now() });
  const a = answers("refused", "accepted");
  await n.deliverLeadNotification(LEAD, { store: q, send: a.send, environment: "preview", sleep: async () => {} });
  assert.equal(a.sent.length, 1);
  assert.equal(q.leads.get(LEAD).next, null);
  q.leads.get(LEAD).lock = 0;
  const r = await n.deliverLeadNotification(LEAD, { store: q, send: a.send, environment: "preview" }, "admin", { force: true, quickRetries: [] });
  assert.equal(r, "accepted");
  assert.equal(q.attempts.at(-1).channel, "admin");
});

test("claim error (database down after the save): skipped, nothing sent", async () => {
  const a = answers();
  const r = await n.deliverLeadNotification(LEAD, { store: { claim: async () => { throw new Error("down"); }, recordAttempt: async () => true }, send: a.send, environment: "preview" });
  assert.equal(r, "skipped");
  assert.equal(a.sent.length, 0);
});

test("email mode is browser unless LEAD_EMAIL_MODE is exactly 'server'", () => {
  assert.equal(n.emailModeFromEnv(undefined), "browser");
  assert.equal(n.emailModeFromEnv("yes"), "browser");
  assert.equal(n.emailModeFromEnv(" Server "), "server");
});

// ── /api/leads in server email mode ──────────────────────────────
const valid = {
  lead_id: LEAD,
  form_id: "main_lead_form",
  first_name: "TEST",
  last_name: "Lead",
  email: "test.lead@example.com",
  phone: "(212) 555-0142",
  state: "TX",
  category: "Debt Relief",
  consent_given: true,
  consent_version: "v1",
  page_url: "https://www.wehelpfinance.com/get-help",
  email_subject: "New Debt Relief Lead - TX - $20k",
};
function store(mode) {
  const failures = [];
  return {
    failures,
    async submit() {
      if (mode === "down") return { status: "error", code: "db_unreachable" };
      return { status: "inserted", possibleDuplicate: false };
    },
    async recordFailure(f) {
      failures.push(f);
    },
  };
}

test("server mode, saved: response tells the browser the server sends the email", async () => {
  const sent = [];
  const r = await processLeadSubmission(valid, "preview", store("ok"), () => {}, {
    emailMode: "server",
    sendEmail: async (p) => (sent.push(p), { outcome: "accepted" }),
  });
  assert.equal(r.body.saved, true);
  assert.equal(r.body.email_mode, "server");
  assert.equal(sent.length, 0, "notification goes after the response, not inside it");
});

test("server mode, database down: server sends DATABASE_SAVE_FAILED backup with all details; logs have no PII", async () => {
  const sent = [];
  const logs = [];
  const st = store("down");
  const r = await processLeadSubmission(valid, "production", st, (l) => logs.push(l), {
    emailMode: "server",
    sendEmail: async (p) => (sent.push(p), { outcome: "accepted", code: "w3f_accepted" }),
  });
  assert.equal(r.httpStatus, 503);
  assert.equal(r.body.saved, false);
  assert.equal(r.body.backup_email, "accepted");
  assert.equal(sent.length, 1);
  assert.match(sent[0].subject, /DATABASE_SAVE_FAILED — New Debt Relief Lead - TX - \$20k/);
  assert.equal(sent[0]["Lead ID"], LEAD);
  assert.equal(sent[0].Phone, "2125550142");
  assert.equal(sent[0]["Source page"], valid.page_url);
  assert.ok(sent[0]["Consent text shown"].length > 50);
  assert.equal(st.failures[0].backup_email, "accepted");
  const all = JSON.stringify([logs, r.body, st.failures]);
  for (const pii of ["TEST", "example.com", "2125550142", "555-0142"]) assert.ok(!all.includes(pii), pii);
});

test("server mode, database down and server backup refused: browser is told to send its own", async () => {
  const r = await processLeadSubmission(valid, "production", store("down"), () => {}, {
    emailMode: "server",
    sendEmail: async () => ({ outcome: "failed", code: "w3f_403" }),
  });
  assert.equal(r.body.backup_email, "failed");
});

test("storage not configured in server mode: backup still sent", async () => {
  let sent = 0;
  const r = await processLeadSubmission(valid, "production", null, () => {}, {
    emailMode: "server",
    sendEmail: async () => (sent++, { outcome: "accepted", code: "ok" }),
  });
  assert.equal(r.httpStatus, 503);
  assert.equal(sent, 1);
});

test("browser mode (default): server sends nothing, response says browser", async () => {
  const r = await processLeadSubmission(valid, "preview", store("down"), () => {});
  assert.equal(r.body.email_mode, "browser");
  assert.equal(r.body.backup_email, "not_sent");
});
