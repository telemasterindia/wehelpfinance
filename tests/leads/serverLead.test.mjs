// Unit tests for the server-side lead rules (src/lib/leads/serverLead.ts).
// Run: npm run test:leads   (compiles with tsc, then node --test)
// Uses fake values only; no network, no database.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { processLeadSubmission } = require("../../.leads-test-build/lib/leads/serverLead.js");
const consent = require("../../.leads-test-build/lib/leads/consent.js");

const ID = "6f1d2c3b-4a5e-4f70-8a9b-0c1d2e3f4a5b";
const valid = {
  lead_id: ID,
  form_id: "main_lead_form",
  first_name: "Test",
  last_name: "Lead",
  email: "Test.Lead@Example.com",
  phone: "(212) 555-0142",
  state: "TX",
  category: "Debt Relief",
  consent_given: true,
  consent_version: "v1",
  consent_text: "anything the browser sends here is ignored",
  page_url: "https://www.wehelpfinance.com/blog/x",
};

function memoryStore(behaviour = "ok") {
  const rows = new Map();
  const failures = [];
  return {
    rows,
    failures,
    async submit(row) {
      if (behaviour === "throw") throw new Error("boom");
      if (behaviour === "error") return { status: "error", code: "db_unreachable" };
      if (behaviour === "rate") return { status: "rate_limited" };
      if (rows.has(row.lead_id)) return { status: "existing", possibleDuplicate: false };
      rows.set(row.lead_id, row);
      return { status: "inserted", possibleDuplicate: false };
    },
    async recordFailure(f) {
      failures.push(f);
    },
  };
}

test("valid lead is saved and success says saved:true", async () => {
  const store = memoryStore();
  const r = await processLeadSubmission(valid, "preview", store);
  assert.equal(r.httpStatus, 200);
  assert.equal(r.body.saved, true);
  const row = store.rows.get(ID);
  assert.equal(row.phone, "2125550142");
  assert.equal(row.email, "test.lead@example.com");
  assert.equal(row.environment, "preview");
});

test("consent text comes from the server, not the request", async () => {
  const store = memoryStore();
  await processLeadSubmission(valid, "preview", store);
  const row = store.rows.get(ID);
  // Same pieces ConsentCheckbox renders: disclosure, "View our", link text, "."
  assert.equal(
    row.consent_text,
    `${consent.CONSENT_DISCLOSURE_TEXT} ${consent.CONSENT_PRIVACY_LEAD_IN} ${consent.CONSENT_PRIVACY_LINK_TEXT}.`,
  );
  assert.equal(row.consent_text, consent.CONSENT_DISPLAYED_TEXT);
  assert.equal(
    row.consent_text,
    "I agree to be contacted by WeHelpFinance and its specialist partners about my request — by phone, text, or email, including by automated telephone dialing systems and prerecorded messages — even if my number is on a do-not-call list. This isn't required to purchase anything, and I can opt out at any time. View our Privacy Policy.",
  );
  assert.equal(row.consent_version, "v1");
});

test("same lead_id twice: second call is success without a second row", async () => {
  const store = memoryStore();
  await processLeadSubmission(valid, "preview", store);
  const r = await processLeadSubmission(valid, "preview", store);
  assert.equal(r.body.saved, true);
  assert.equal(r.body.already_saved, true);
  assert.equal(store.rows.size, 1);
});

test("missing consent is refused and nothing is saved", async () => {
  const store = memoryStore();
  const r = await processLeadSubmission({ ...valid, consent_given: false }, "preview", store);
  assert.equal(r.httpStatus, 400);
  assert.equal(r.body.code, "consent_required");
  assert.equal(store.rows.size, 0);
});

test("unknown consent version is refused", async () => {
  const r = await processLeadSubmission({ ...valid, consent_version: "v9" }, "preview", memoryStore());
  assert.equal(r.body.code, "consent_required");
});

for (const [field, value] of [
  ["email", "test@invalid"],
  ["phone", "555-123-4567"],
  ["phone", "000-000-0000"],
  ["phone", "44 20 7946 0958"],
  ["first_name", "   "],
  ["last_name", ""],
  ["state", "Texas"],
  ["notes", "x".repeat(501)],
]) {
  test(`invalid ${field} (${JSON.stringify(value).slice(0, 20)}) is refused, field named, value not echoed`, async () => {
    const store = memoryStore();
    const r = await processLeadSubmission({ ...valid, [field]: value }, "preview", store);
    assert.equal(r.httpStatus, 400);
    assert.equal(r.body.code, "invalid_field");
    assert.equal(r.body.field, field);
    assert.ok(!JSON.stringify(r.body).includes(String(value).trim() || "\u0000"));
    assert.equal(store.rows.size, 0);
  });
}

test("bad lead_id or form_id is refused", async () => {
  assert.equal((await processLeadSubmission({ ...valid, lead_id: "123" }, "preview", memoryStore())).httpStatus, 400);
  assert.equal((await processLeadSubmission({ ...valid, form_id: "x" }, "preview", memoryStore())).httpStatus, 400);
  assert.equal((await processLeadSubmission(null, "preview", memoryStore())).httpStatus, 400);
});

test("honeypot filled: reported as suppressed, nothing saved", async () => {
  const store = memoryStore();
  const r = await processLeadSubmission({ ...valid, honeypot: "spam" }, "preview", store);
  assert.equal(r.body.suppressed, true);
  assert.equal(r.body.saved, false);
  assert.equal(store.rows.size, 0);
});

test("database error: never saved:true, failure recorded without PII, log has no PII", async () => {
  for (const mode of ["error", "throw"]) {
    const store = memoryStore(mode);
    const logs = [];
    const r = await processLeadSubmission(valid, "preview", store, (l) => logs.push(l));
    assert.equal(r.httpStatus, 503);
    assert.equal(r.body.saved, false);
    assert.equal(r.body.code, "storage_unavailable");
    assert.equal(store.failures.length, 1);
    assert.deepEqual(Object.keys(store.failures[0]).sort(), ["backup_email", "environment", "error_code", "form_id", "lead_id"]);
    const all = JSON.stringify([logs, r.body, store.failures]);
    for (const pii of ["Test", "Lead@", "2125550142", "555-0142", "example.com"]) {
      assert.ok(!all.includes(pii), `${mode}: output contains ${pii}`);
    }
  }
});

test("store not configured: storage_unavailable, not saved", async () => {
  const r = await processLeadSubmission(valid, "production", null);
  assert.equal(r.httpStatus, 503);
  assert.equal(r.body.saved, false);
});

test("database rate limit: 429 rate_limited", async () => {
  const r = await processLeadSubmission(valid, "preview", memoryStore("rate"));
  assert.equal(r.httpStatus, 429);
  assert.equal(r.body.code, "rate_limited");
});

test("contact form: no consent needed, phone optional, message required", async () => {
  const base = { lead_id: ID, form_id: "contact_form", full_name: "Test Contact", email: "c@example.com" };
  assert.equal((await processLeadSubmission({ ...base, message: "Hi" }, "preview", memoryStore())).body.saved, true);
  assert.equal((await processLeadSubmission(base, "preview", memoryStore())).body.field, "message");
});

test("inline card requires state; city form needs only first name", async () => {
  const inline = { ...valid, form_id: "inline_consultation_card", state: "" };
  assert.equal((await processLeadSubmission(inline, "preview", memoryStore())).body.field, "state");
  const city = { ...valid, form_id: "city_guide_form", last_name: "" };
  assert.equal((await processLeadSubmission(city, "preview", memoryStore())).body.saved, true);
});
