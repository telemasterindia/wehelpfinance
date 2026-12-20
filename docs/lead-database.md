# Lead database: setup, security and recovery

Applies to PR 39 (Dec 2026 form audit, fix 2). Nothing here is live until the PR is merged and deployed.

## Data flow

1. The visitor submits a form. The browser checks the fields.
2. The browser sends the lead to `POST /api/leads` (same site only, with `keepalive`, so the request still reaches the server if the tab is closed right after submit).
3. The server checks every field again, adds the consent text for the version the visitor saw, and calls `whf_submit_lead` in Supabase with the service-role key.
4. Supabase saves the row, or returns the existing row if the same `lead_id` was already saved (retry or double click), or refuses it (rate limit, broken rule).
5. Only after Supabase confirms the row does the browser show success and send GA4 `generate_lead` (once per `lead_id`).
6. The email notification goes out. Who sends it depends on `LEAD_EMAIL_MODE` (next section).
7. If step 3 or 4 fails (database down, timeout, network), a backup email whose subject starts `DATABASE_SAVE_FAILED` goes out with every detail and the same `lead_id`. The visitor is told the request could not be confirmed and is given the phone number. No success screen, no `generate_lead`.

## Email modes

| | Browser mode (default, today's Web3Forms plan) | Server mode (`LEAD_EMAIL_MODE=server`) |
|---|---|---|
| Saved lead | The visitor's browser sends the email, retries twice, and reports the result. | The server sends it after the response (`after()`), retries twice, then the queue retries on a schedule. The browser sends nothing. |
| Tab closed after the save | No email from the browser. The lead is safe in `whf_leads` and shows in `whf_lead_attention` as `email_unconfirmed` after 15 minutes. | Email still goes out: the server sends it after the response, and the queue picks up any lead still `pending` 3 minutes after its save. |
| Database down | The browser sends the `DATABASE_SAVE_FAILED` backup. | The server sends the backup before answering. If Web3Forms doesn't accept it, the browser sends a second backup copy. |
| Requirement | Nothing new. | Web3Forms must accept requests from the server (see below). |

**Server mode needs Web3Forms to accept server requests.** Web3Forms answers 403 to requests from a server unless the account is on a paid plan and the server's IP address is on its safelist (Web3Forms' own docs and blog; they ask you to email support with the server IPs). Vercel functions don't have fixed outgoing IPs unless Static IPs are turned on, which Vercel offers on Pro and Enterprise plans only. So server mode needs: a paid Web3Forms plan, Vercel Static IPs, and Web3Forms support adding those IPs. Until then, keep browser mode. Switching is one environment variable, no code change.

**The retry queue** (`/api/cron/lead-notifications`, run by Vercel Cron from `vercel.json`):
- Claims due leads with `whf_claim_lead_notifications`: row locks plus a 3-minute lease, so two runs (or `after()` and a run) never send the same lead at once. Tested: 30 concurrent runs over 50 due leads claimed each lead exactly once.
- Retry schedule after attempts 1–5: 1, 5, 15, 60, 240 minutes; 65 minutes after a Web3Forms 429. At most 6 attempts, then the lead shows as `email_failed`.
- A refused message (e.g. a wrong access key) is not retried automatically.
- On the Vercel Hobby plan, crons may run only once a day, so `vercel.json` runs it daily at 05:30 UTC. On Pro, change the schedule to `*/5 * * * *`.
- In browser mode the cron sends nothing; it only reads the database once a day, which also counts as activity for a free Supabase project.

**What is recorded.** Every attempt, from any sender (browser, server, cron, admin), is a row in `whf_lead_notification_attempts`: lead ID, kind (notification or backup), sender, attempt number, outcome, HTTP status, a short code and Web3Forms' message with anything that looks like an address or number removed. No other lead data.

| outcome | meaning |
|---|---|
| `accepted` | Web3Forms answered 200 with `success: true`: it accepted the email for sending. Web3Forms gives no delivery receipt on this API, so this is not proof it reached the inbox. Final. |
| `failed` | An error answer, or the request couldn't be made. Retried when the error is temporary (5xx, 403, network). |
| `rate_limited` | Web3Forms answered 429. Retried after 65 minutes. |
| `unconfirmed` | No answer in time. It may have been accepted, so a retry can produce a second copy of the same email (same lead ID in both). |

**Test leads.** A lead from a preview deployment, with an `@example.com` email, or a first name starting `TEST` gets the subject prefix `[TEST — not a real lead]` and a `test_lead: YES — fake test submission, do not contact` line.

## Existing objects in the Supabase project

The WebFinance project (krdcrktkpjhkzmwgcwec) already has `public.leads`, `agents`, `lead_agent_routing`, `lead_audit_logs`, `sms_queue`, the functions `log_lead_change()` and `update_updated_at_column()`, and their triggers, policies and grants. Nothing in this repository uses them. PR 39 does not touch any of them: every PR 39 object has its own `whf_` name (Amit's decision, Dec 21), and `supabase/tests/coexistence_test.sh` proves on a simulated copy that their definitions, grants, policies, triggers and rows are byte-for-byte the same before and after the migration.

## Production setup (in this order, each step only on Amit's approval)

1. **Check names are free.** Supabase → SQL Editor → run `supabase/pre_migration_inventory.sql` (read-only). It must show no `NAME CONFLICT` row. (Optional: `supabase/inspect_existing_schema.sql`, also read-only, section 7 lists every `whf_` name as free or taken.)
2. **Run the migration.** SQL Editor → paste `supabase/migrations/20261220000000_create_leads.sql` → Run. It runs in one transaction, creates only `whf_` objects, drops nothing, and stops before any change if a `whf_` name is taken or Postgres is older than 15. Expected result: "Success. No rows returned".
3. **Check it.** `select count(*) from whf_leads;` returns 0. `select * from whf_lead_attention;` returns no rows.
4. **Vercel → Project wehelpfinance → Settings → Environment Variables**, for Production and Preview, marked Sensitive:
   - `SUPABASE_URL` = `https://krdcrktkpjhkzmwgcwec.supabase.co`
   - `SUPABASE_SERVICE_ROLE_KEY` = Supabase → Project Settings → API Keys → the `service_role` key or a secret key (`sb_secret_…`). Never with `NEXT_PUBLIC_`, never in code, GitHub, a PR or a chat.
   - `CRON_SECRET` = any random string of 16+ characters.
   - Optional `LEAD_ADMIN_SECRET` = 32+ random characters (turns on the admin resend endpoint).
   - Leave `LEAD_EMAIL_MODE` unset (browser email mode) until server mode is ready (below).
5. **Redeploy the PR 39 preview** (Vercel → Deployments → the PR 39 preview → Redeploy) so it picks up the variables.
6. **Preview test with fake leads** on each of the five forms: first name `TEST`, email `…@example.com`, a phone like 212-555-01xx. Each should create one row in `whf_leads` (`environment = 'preview'`) and one email whose subject starts `[TEST — not a real lead]`. These test emails go to the live lead inbox, clearly marked.
7. **Merge and deploy** PR 39 (Amit's call).
8. **Daily:** `select * from whf_lead_attention order by created_at desc;` (see below).

Without step 4 the server answers "storage unavailable", so every lead would go out only as a `DATABASE_SAVE_FAILED` backup email. Do not merge before step 4.

### Switching on server-side email (optional, needs paid services)

1. Web3Forms: a paid plan that accepts server requests (confirm the tier with Web3Forms support), and ask support to add Vercel's static IPs to the account's safelist.
2. Vercel: Pro plan, then Project Settings → Networking → Static IPs → pick the region the functions run in → copy the IPs for step 1.
3. Vercel variable `LEAD_EMAIL_MODE=server`, redeploy, and repeat the preview test.
4. On Pro, change the cron in `vercel.json` to `*/5 * * * *` so retries run every 5 minutes instead of daily.

## Security

- Row Level Security is ON for `whf_leads`, `whf_lead_save_failures` and `whf_lead_notification_attempts`, with no policies. `anon` and `authenticated` have all table, sequence, view and function privileges revoked, so the public key can't read or write anything.
- Only the server (service role) can call `whf_submit_lead`, `whf_record_lead_notification_attempt`, `whf_claim_lead_notifications` and `whf_lead_db_ping`. The admin tools (`recover_backup_lead`, `requeue_lead_notification`, `requeue_failed_notifications`, `mark_lead_handled`, `resolve_save_failure`) live in a separate `whf_lead_admin` schema that the Supabase API doesn't expose; no API role can use the schema or run them. Only the database owner can, from the SQL editor.
- `/api/cron/lead-notifications` needs `CRON_SECRET`; `/api/admin/lead-notifications` needs `LEAD_ADMIN_SECRET` (off when unset). Both answer with counts only.
- No visitor IP address or browser fingerprint is stored. The per-instance rate limit uses a one-way hash of the IP, kept in memory for 10 minutes.
- Logs carry only `lead_id`, `form_id` and an error code. API errors name a field, never its value.
- Rate limits, in layers:
  - **Database (global, atomic):** at most 5 leads per email and per phone per hour. `whf_submit_lead` takes transaction-level advisory locks on the email, phone and lead_id before counting, so concurrent requests can't slip past the limit. Tested: 40 simultaneous submissions for one email stored exactly 5 rows (the version without locks stored 18 to 39).
  - **Server (per instance only):** 8 submissions per visitor per 10 minutes, keyed by a one-way hash of the IP held in memory. Vercel runs many short-lived instances, so this is a speed bump, not a guarantee: a visitor spread across instances can exceed it, and it resets when an instance stops.
  - **Recommended global per-visitor limit:** a Vercel Firewall rate-limit rule (Firewall → Configure → New rule): if Request Path equals `/api/leads` and Method is POST, rate limit 10 requests per 60 seconds per IP, then deny (429). It runs at Vercel's edge for all instances and stores nothing in our database. Add a second rule for `/api/leads/email-result` (20 per 60 s). Check that your Vercel plan includes rate-limit rules.

## Daily check and recovery (admin)

In Supabase SQL Editor:

```sql
select * from whf_lead_attention order by created_at desc;
```

| issue | meaning | what to do |
|---|---|---|
| `save_failed` | The server couldn't save the lead. It may exist only as a `DATABASE_SAVE_FAILED` email. `detail` shows whether the backup email was accepted. | Find the email with that `lead_id` and recover it (below). |
| `email_retrying` | Saved; the email isn't accepted yet and another automatic try is scheduled. | Nothing yet. |
| `email_failed` | Saved; the email was not accepted and no automatic tries are left. | Requeue it, or work the lead from the `whf_leads` table and mark it handled. |
| `email_unconfirmed` | Saved; no confirmed answer from Web3Forms (browser never reported back, or timeouts). | Check the inbox; requeue, or work it from the table. |

Attempt history for one lead:

```sql
select created_at, kind, channel, attempt_no, outcome, http_status, code, provider_message
  from whf_lead_notification_attempts where lead_id = '<lead_id>' order by created_at;
```

Resend (server mode; the queue sends it on its next run, with 3 more tries):

```sql
select whf_lead_admin.requeue_lead_notification('<lead_id>');
select whf_lead_admin.requeue_failed_notifications(7);   -- every unaccepted lead from the last 7 days
```

Or immediately, from a terminal: `POST /api/admin/lead-notifications` with header `Authorization: Bearer <LEAD_ADMIN_SECRET>` and body `{"lead_id":"<lead_id>"}` (or `{"run_queue":true}`).

When a person has dealt with a lead another way (for example called them from the `whf_leads` table):

```sql
select whf_lead_admin.mark_lead_handled('<lead_id>', 'called from whf_leads table');
select whf_lead_admin.resolve_save_failure('<lead_id>', 'test submission');   -- close a save failure needing no recovery
```

Also search the lead inbox for `DATABASE_SAVE_FAILED`: if the database was fully down, the failure may not be listed in the view.

To recover a backup-only lead, copy its fields from the email into:

```sql
select whf_lead_admin.recover_backup_lead(jsonb_build_object(
  'lead_id', '<lead_id from the email>',
  'form_id', '<form_id from the email>',
  'first_name', '…', 'last_name', '…', 'email', '…', 'phone', '<10 digits>',
  'state', '..', 'category', '…',
  'consent_given', true, 'consent_version', 'v1',
  'consent_text', '<exact consent text for that version, from src/lib/whf_leads/consent.ts>',
  'environment', 'production'
));
```

It is idempotent by `lead_id`, marks the row `recovered_from_backup`, and closes the matching failure.

## Tests

- `npm run test:leads`: 68 unit tests (server rules, email content for every form, server mode, retry queue, browser flow, failures). Fake data, no network.
- `tests/leads/forms.integration.test.mjs`: 65 end-to-end tests, 13 scenarios for each of the five forms, against a real Postgres with the migration applied (set `LEADS_PG` to the psql connection arguments of a scratch database).
- `supabase/tests/leads_security_test.sql`: 25 database checks (idempotency, rate limit, consent, notification attempts and schedule, claim lease, attempt cap, admin tools, RLS, role access).
- `supabase/tests/coexistence_test.sh`: the migration leaves the existing project objects unchanged.
- Run the database tests only on a scratch database with Supabase-style roles, never on production.
