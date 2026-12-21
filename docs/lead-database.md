# Lead database: setup, daily review and recovery

Applies to PR 39. Nothing here is live until the PR is merged and deployed.

**Release mode: browser email.** Amit's decision (Dec 21): Supabase stores every lead; Web3Forms sends the email from the visitor's browser, on the current Web3Forms plan. No paid upgrade, no Static IPs, no other email provider. The server-side email code stays in the PR, switched off (`LEAD_EMAIL_MODE` unset).

## Known limitation: an email can be missed when the visitor closes the tab

In browser mode the email is sent by the visitor's browser, after the database has confirmed the save. If the visitor closes the tab, loses connection or the browser crashes in that moment (usually about a second), **the lead is saved in `whf_leads` but no email is sent, and nothing sends it later.** GA4 also misses that conversion, because `generate_lead` fires in the same page.

What protects the lead:
- The save request uses `keepalive`, so it finishes even if the tab closes while it is in flight.
- The lead stays `pending`. After 15 minutes it appears in `whf_lead_attention` as `email_unconfirmed`. The daily review below catches it.
- If the browser started the Web3Forms request before closing, `keepalive` lets that request finish too, but its result can't be reported back, so the lead can show as `email_unconfirmed` even though the email arrived. Check the inbox before calling it missed.

"Accepted" in this system means Web3Forms answered `success: true`. Web3Forms gives no delivery receipt, so nothing here proves an email reached the inbox.

The free Web3Forms plan accepts 250 submissions a month and refuses the rest. Past that limit, leads are still saved, and their emails show as `email_failed`.

## Data flow (browser mode)

1. The visitor submits a form. The browser checks the fields.
2. The browser sends the lead to `POST /api/leads` (same site only, `keepalive`, 15 s timeout).
3. The server checks every field again, adds the consent text for the version the visitor saw, and calls `whf_submit_lead` in Supabase with the service-role key.
4. Supabase saves the row, returns the existing row for a retry or double click (same `lead_id`), or refuses it (5 per hour per email or phone, or a broken rule).
5. Only after the save is confirmed does the visitor see success and GA4 get `generate_lead` (once per `lead_id`).
6. The browser sends the Web3Forms email (`database_status: SAVED`, all fields, lead ID, source page, form, time, consent version), retrying twice on a timeout, network error or 5xx, and reports the outcome to `POST /api/leads/email-result`. A resend of a lead whose email was already accepted sends nothing.
7. If the save fails, the browser sends a backup email whose subject starts `DATABASE_SAVE_FAILED`, with every detail and the same lead ID. The visitor is told the request could not be confirmed and is given (718) 360-4806. No success screen, no `generate_lead`.

## Production setup

Each step is Amit's to run and approve. Nothing here is run automatically.

### 1. Collision check (read-only)

Supabase → SQL Editor → New query → paste `supabase/whf_collision_check.sql` → Run.

Expected: **"No rows returned"**. Any row means a `whf_` name is already taken: stop and send the result.

### 2. Run the migration

SQL Editor → New query → paste all of `supabase/migrations/20261220000000_create_leads.sql` → Run.

Expected: "Success. No rows returned". The script runs in one transaction. It creates only `whf_` objects (plus the admin functions inside the new `whf_lead_admin` schema), drops nothing and changes no existing object. Its guard stops before any change if any object with a `whf_` name that isn't its own already exists, or if Postgres is older than 15. A stop shows "Stopped: … Nothing was changed."

### 3. Check it

```sql
select count(*) from whf_leads;              -- 0
select * from whf_lead_attention;            -- no rows
select relname, relrowsecurity from pg_class where relname in ('whf_leads','whf_lead_save_failures','whf_lead_notification_attempts');   -- all true
```

### 4. Vercel environment variables

Vercel → project **wehelpfinance** → **Settings** → **Environment Variables**. For each variable: **Add New** → Key → Value → tick **Production** and **Preview** (leave Development unticked) → turn on **Sensitive** → **Save**.

| Key | Value |
|---|---|
| `SUPABASE_URL` | `https://krdcrktkpjhkzmwgcwec.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → **Project Settings** → **API Keys** → the `service_role` key, or a new **Secret key** (suggested name `wehelpfinance-vercel`, value starts `sb_secret_`). Copy it straight from Supabase into Vercel. |
| `CRON_SECRET` | Any random string of 32+ letters and digits (for example from a password manager). Vercel sends it to the daily cron call. |

Do not add:
- `LEAD_EMAIL_MODE`: leaving it unset is what keeps browser email mode.
- `LEAD_ADMIN_SECRET`, `WEB3FORMS_ACCESS_KEY`: used only by server email mode.
- Any name starting with `NEXT_PUBLIC_` for the Supabase values. That prefix would send them to the browser.

Never paste the service-role key into code, GitHub, a PR, a chat or an email.

### 5. Redeploy the PR 39 preview

Vercel → **Deployments** → the latest deployment of branch `claude/form-reliability-fixes` → **⋯** → **Redeploy**. Variables only reach deployments built after they were added.

### 6. Preview acceptance test

Follow `docs/preview-acceptance-checklist.md` with fake leads only.

### 7. Merge and deploy

Amit's decision, after step 6 passes.

### 8. After going live

- In GA4 → **Admin** → **Events** (or **Key events**), mark `generate_lead` as a key event.
- Start the daily review below.

### Rollback

1. Put the site back first: Vercel → **Deployments** → the last production deployment from before PR 39 → **⋯** → **Promote to Production** (or revert the merge commit). The old site posts forms straight to Web3Forms, as before PR 39.
2. If `whf_leads` has leads: Supabase → **Table Editor** → `whf_leads` → **Export** → CSV. The rollback deletes them.
3. SQL Editor → paste `supabase/rollback_20261220000000_create_leads.sql` → Run. One transaction; it checks that every object it drops carries the PR 39 marker; it uses no CASCADE, so it can't remove anything else; it names no existing object.
4. Optional: delete the three Vercel variables.

## Daily review (about 5 minutes)

Once a day, Supabase → SQL Editor:

```sql
select issue, lead_id, form_id, created_at, detail
  from whf_lead_attention
 where environment = 'production'
 order by created_at desc;
```

No rows means every lead from the last days is saved and its email was accepted. Then search the lead inbox for **DATABASE_SAVE_FAILED**: a failure can be missing from the list if the database was completely unreachable.

For each row:

| issue | What it means | What to do |
|---|---|---|
| `email_unconfirmed` | Saved, but no confirmed email: usually the visitor closed the tab (see the known limitation). | Search the inbox for the lead ID. If the email is there, mark it handled. If not, open the lead (query below), contact them, mark it handled. |
| `email_failed` | Saved, but Web3Forms didn't accept the email (error, rate limit, or the 250-a-month free limit). | Open the lead, contact them, mark it handled. |
| `save_failed` | The database didn't save it. The lead may exist only as a `DATABASE_SAVE_FAILED` email; `detail` says whether that backup email was accepted. | Find the backup email by lead ID and recover it (below). If there is no email, nothing about the visitor was kept. |
| `email_retrying` | Only in server email mode. | Nothing. |

Open one lead, with everything they submitted:

```sql
select * from whf_leads where lead_id = '<lead_id>';
```

Attempt history (what Web3Forms answered, when):

```sql
select created_at, kind, channel, attempt_no, outcome, http_status, code, provider_message
  from whf_lead_notification_attempts where lead_id = '<lead_id>' order by created_at;
```

Mark a lead handled once someone has dealt with it (it leaves the list; the history stays):

```sql
select whf_lead_admin.mark_lead_handled('<lead_id>', 'called on <date>');
```

Recover a backup-only lead (`save_failed`): copy the fields from its `DATABASE_SAVE_FAILED` email.

```sql
select whf_lead_admin.recover_backup_lead(jsonb_build_object(
  'lead_id', '<lead_id from the email>',
  'form_id', '<form_id from the email>',
  'first_name', '…', 'last_name', '…', 'full_name', '…',
  'email', '…', 'phone', '<10 digits, no spaces>',
  'state', '<2 letters>', 'category', '…',
  'page_url', '<page_url from the email>',
  'consent_given', true, 'consent_version', 'v1',
  'consent_text', (select consent_text from whf_leads where consent_version = 'v1' and consent_text is not null limit 1),
  'environment', 'production'
));
```

The consent text line copies the exact v1 text from an existing lead; if there is none yet, paste `CONSENT_TEXT_BY_VERSION.v1` from `src/lib/leads/consent.ts`. For the contact form, leave out the consent and phone lines and add `'message', '…'`. It is safe to run twice (same lead ID), marks the row `recovered_from_backup`, and closes the failure. A failure that needs no recovery (a test or junk submission):

```sql
select whf_lead_admin.resolve_save_failure('<lead_id>', 'test submission');
```

These admin functions run only from the SQL editor (database owner); the website's key can't call them.

## Security

- Row Level Security is ON for `whf_leads`, `whf_lead_save_failures` and `whf_lead_notification_attempts`, with no policies. `anon` and `authenticated` have all privileges revoked on the tables, sequences, view and functions, so the public key can't read or write anything.
- Only the server (service role) can call `whf_submit_lead`, `whf_record_lead_notification_attempt`, `whf_claim_lead_notifications` and `whf_lead_db_ping`. The admin functions live in `whf_lead_admin`, which no API role can use.
- `/api/cron/lead-notifications` needs `CRON_SECRET`; in browser mode it only reads the database once a day (which also counts as activity for a free Supabase project). `/api/admin/lead-notifications` is off without `LEAD_ADMIN_SECRET` and does nothing in browser mode.
- No visitor IP address or browser fingerprint is stored. The per-instance rate limit uses a one-way hash of the IP, kept in memory for 10 minutes.
- Logs carry only `lead_id`, `form_id` and an error code. API errors name a field, never its value.
- Rate limits: the database allows at most 5 leads per email and per phone per hour (atomic, advisory locks). The server adds 8 per visitor per 10 minutes, per instance only. Recommended: a Vercel Firewall rate-limit rule on `/api/leads` (Firewall → Configure → New rule: path `/api/leads`, method POST, 10 per 60 s per IP, deny), if the plan includes it.

## Existing objects in the Supabase project

The WebFinance project (krdcrktkpjhkzmwgcwec) already has `public.leads`, `agents`, `lead_agent_routing`, `lead_audit_logs`, `sms_queue`, the functions `log_lead_change()` and `update_updated_at_column()`, and their triggers, policies and grants. Nothing in this repository uses them, and PR 39 doesn't touch them: `supabase/tests/coexistence_test.sh` shows on a simulated copy that their definitions, grants, policies, triggers and rows are identical before and after the migration.

## Server email mode (built, switched off, not approved)

`LEAD_EMAIL_MODE=server` would have the server send the email after the response and retry it, so a closed tab no longer matters. It needs a paid Web3Forms plan with the server's IPs on Web3Forms' safelist (their troubleshooting page: "you must have an active Paid subscription" and "contact support with your server IP"), and fixed outgoing IPs, which on Vercel means the Pro plan plus Static IPs ($100 a month per project). Not approved for this release.

## Tests

- `npm run test:leads`: 68 unit tests (server rules, email content for every form, browser flow, failures, server mode, retry queue).
- `tests/leads/forms.integration.test.mjs`: 65 end-to-end tests, 13 scenarios for each of the five forms, against a real Postgres with the migration (set `LEADS_PG` to psql connection arguments for a scratch database). Real: browser submitter, server save logic, email code, database. Faked: Web3Forms answers, network, GA4. Not run: the route files, the Supabase REST client, the React components; the preview acceptance test covers those.
- `supabase/tests/leads_security_test.sql`: 25 database checks.
- `supabase/tests/coexistence_test.sh`: existing project objects unchanged by the migration.
- `supabase/tests/guard_and_rollback_test.sh`: the guard stops for every kind of foreign `whf_` object; the collision check returns no rows on a clean copy; a second run keeps data; the rollback removes every `whf_` object, leaves existing objects alone, and refuses a `whf_` object it doesn't own.
- Run database tests only on a scratch database with Supabase-style roles, never on production.
