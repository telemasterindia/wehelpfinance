// Browser-side flow tests for src/lib/leads/submitLead.ts with a fake
// fetch: database first, email second, backup email on a failed save.
// Run: npm run test:leads. Fake values only; nothing leaves the machine.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import Module from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const build = path.resolve(here, "../../.leads-test-build");
// Map the "@/..." alias to the compiled build.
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
globalThis.window = { location: { origin: "https://www.wehelpfinance.com", pathname: "/blog/test", search: "", href: "https://www.wehelpfinance.com/blog/test" } };
globalThis.document = { referrer: "" };

const require = createRequire(import.meta.url);
const { submitLead } = require(path.join(build, "lib/leads/submitLead.js"));

let calls;
let script;
function json(status, body) {
  return { ok: status >= 200 && status < 300, status, json: async () => body };
}
globalThis.fetch = async (url, init = {}) => {
  const body = init.body ? JSON.parse(init.body) : null;
  calls.push({ url: String(url), body });
  const handler = script[String(url)];
  if (!handler) return json(200, { ok: true });
  return handler(body);
};

const fields = { first_name: "Test", last_name: "Lead", email: "t@example.com", phone: "2125550142", state: "TX" };
const opts = { formId: "main_lead_form", subject: "New Debt Relief Lead - TX", includeConsent: true, consentGiven: true, leadId: "6f1d2c3b-4a5e-4f70-8a9b-0c1d2e3f4a5b", emailRetryDelaysMs: [0, 0] };
const W3F = "https://api.web3forms.com/submit";

beforeEach(() => {
  calls = [];
  script = {};
});

test("saved: database first, then email, then email result; success", async () => {
  script["/api/leads"] = () => json(200, { ok: true, saved: true, lead_id: opts.leadId, possible_duplicate: false });
  script[W3F] = () => json(200, { success: true });
  const r = await submitLead(fields, opts);
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(r.ok, true);
  assert.deepEqual(calls.map((c) => c.url), ["/api/leads", W3F, "/api/leads/email-result"]);
  assert.equal(calls[0].body.lead_id, opts.leadId);
  assert.equal(calls[0].body.page_url, "https://www.wehelpfinance.com/blog/test");
  assert.equal(calls[1].body.database_status, "SAVED");
  assert.deepEqual(calls[2].body, { lead_id: opts.leadId, kind: "notification", status: "sent" });
});

test("saved but email fails: still success (lead is stored), email marked failed", async () => {
  script["/api/leads"] = () => json(200, { ok: true, saved: true });
  script[W3F] = () => json(500, { success: false });
  const r = await submitLead(fields, opts);
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(r.ok, true);
  assert.equal(r.emailSent, false);
  assert.equal(calls.filter((c) => c.url === W3F).length, 3, "5xx retried twice");
  assert.deepEqual(calls.at(-1).body, { lead_id: opts.leadId, kind: "notification", status: "failed" });
});

for (const [name, handler] of [
  ["server 503", () => json(503, { ok: false, saved: false, code: "storage_unavailable" })],
  ["server 500 non-JSON", () => ({ ok: false, status: 500, json: async () => { throw new Error("html"); } })],
  ["network error", () => { throw new TypeError("Failed to fetch"); }],
  ["200 without saved:true", () => json(200, { ok: true })],
]) {
  test(`save fails (${name}): backup email flagged DATABASE_SAVE_FAILED, never success`, async () => {
    script["/api/leads"] = handler;
    script[W3F] = () => json(200, { success: true });
    const r = await submitLead(fields, opts);
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(r.ok, false);
    assert.equal(r.kind, "unconfirmed");
    assert.equal(r.backupSent, true);
    assert.match(r.error, /couldn't confirm/);
    assert.match(r.error, /\(718\) 360-4806/);
    const email = calls.find((c) => c.url === W3F).body;
    assert.match(email.subject, /^DATABASE_SAVE_FAILED/);
    assert.equal(email.database_status, "DATABASE_SAVE_FAILED");
    assert.equal(email.lead_id, opts.leadId);
    assert.deepEqual(calls.at(-1).body, { lead_id: opts.leadId, kind: "backup", status: "sent" });
  });
}

test("save fails and backup email fails too: unconfirmed, backupSent false", async () => {
  script["/api/leads"] = () => json(503, { ok: false, code: "storage_unavailable" });
  script[W3F] = () => json(429, {});
  const r = await submitLead(fields, opts);
  assert.equal(r.ok, false);
  assert.equal(r.kind, "unconfirmed");
  assert.equal(r.backupSent, false);
});

test("invalid field: message shown, no email sent", async () => {
  script["/api/leads"] = () => json(400, { ok: false, code: "invalid_field", field: "phone" });
  const r = await submitLead(fields, opts);
  assert.equal(r.kind, "invalid");
  assert.match(r.error, /phone/);
  assert.ok(!calls.some((c) => c.url === W3F));
});

test("rate limited: no email, call-us message", async () => {
  script["/api/leads"] = () => json(429, { ok: false, code: "rate_limited" });
  const r = await submitLead(fields, opts);
  assert.equal(r.kind, "rate_limited");
  assert.ok(!calls.some((c) => c.url === W3F));
});

test("honeypot filled: nothing is sent at all", async () => {
  const r = await submitLead(fields, { ...opts, honeypot: "bot" });
  assert.equal(r.ok, true);
  assert.equal(r.suppressed, true);
  assert.equal(calls.length, 0);
});

test("retry reuses the same lead_id", async () => {
  script["/api/leads"] = () => json(503, { ok: false });
  script[W3F] = () => json(200, { success: true });
  await submitLead(fields, opts);
  script["/api/leads"] = () => json(200, { ok: true, saved: true, already_saved: false });
  await submitLead(fields, opts);
  const ids = calls.filter((c) => c.url === "/api/leads").map((c) => c.body.lead_id);
  assert.deepEqual(ids, [opts.leadId, opts.leadId]);
});

test("device and browser are not sent to the database", async () => {
  script["/api/leads"] = () => json(200, { ok: true, saved: true });
  script[W3F] = () => json(200, { success: true });
  await submitLead({ ...fields, device: "Mobile", browser: "Chrome", report_printed: "yes" }, opts);
  const dbBody = calls[0].body;
  assert.equal(dbBody.device, undefined);
  assert.equal(dbBody.browser, undefined);
  assert.equal(dbBody.report_printed, true);
});

test("email fails once with 5xx then succeeds on retry: recorded as sent", async () => {
  script["/api/leads"] = () => json(200, { ok: true, saved: true });
  let n = 0;
  script[W3F] = () => (++n === 1 ? json(502, {}) : json(200, { success: true }));
  const r = await submitLead(fields, opts);
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(r.ok, true);
  assert.equal(r.emailSent, true);
  assert.equal(calls.filter((c) => c.url === W3F).length, 2);
  assert.deepEqual(calls.at(-1).body, { lead_id: opts.leadId, kind: "notification", status: "sent" });
});

test("email 429 is not retried (Web3Forms blocks for an hour)", async () => {
  script["/api/leads"] = () => json(200, { ok: true, saved: true });
  script[W3F] = () => json(429, {});
  await submitLead(fields, opts);
  assert.equal(calls.filter((c) => c.url === W3F).length, 1);
});
