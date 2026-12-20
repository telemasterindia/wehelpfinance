# Lead database: setup, security and recovery

Applies to PR 39 (Dec 2026 form audit, fix 2). Nothing here is live until the PR is merged and deployed.

## Data flow

1. The visitor submits a form. The browser checks the fields.
2. The browser sends the lead to `POST /api/leads` (same site only).
3. The server checks every field again, adds the consent text for the version the visitor saw, and calls `submit_lead` in Supabase with the service-role key.
4. Supabase saves the row, or returns the existing row if the same `lead_id` was already saved (retry or double click), or refuses it (rate limit, broken rule).
5. Only after Supabase confirms the row does the browser show success and send GA4 `generate_lead` (once per `lead_id`).
6. The browser sends the Web3Forms email notification (subject unchanged, `database_status: SAVED`) and reports the email result to `POST /api/leads/email-result`.
7. If step 3 or 4 fails (database down, timeout, network), the browser sends a Web3Forms backup email with a subject starting `DATABASE_SAVE_FAILED` and the same `lead_id`. The visitor is told the request could not be confirmed and is given the phone number. No success screen, no `generate_lead`.

## Setup (once, before merging)

0. Run `supabase/pre_migration_inventory.sql` in the SQL editor first. It only reads the catalog and row counts. Any `NAME CONFLICT` row must be resolved before the migration.

1. In the WeHelpFinance Supabase project, open SQL Editor and run `supabase/migrations/20261220000000_create_leads.sql`. It is safe to run twice.
2. In Vercel → project `wehelpfinance` → Settings → Environment Variables, add for **Production** and **Preview**, marked **Sensitive**:
   - `SUPABASE_URL`: Supabase → Project Settings → API → Project URL (`https://<project-ref>.supabase.co`).
   - `SUPABASE_SERVICE_ROLE_KEY`: Supabase → Project Settings → API Keys → the `service_role` key (legacy) or a secret key (`sb_secret_…`).
   Never add `NEXT_PUBLIC_` to either name. Never paste either value into code, GitHub, a PR or a chat.
3. Redeploy the preview, then test with clearly fake leads. Preview rows are stored with `environment = 'preview'`.

Without these variables the server answers "storage unavailable", so every lead would go out as a `DATABASE_SAVE_FAILED` backup email. Do not merge before step 2.

## Security

- Row Level Security is ON for `leads` and `lead_save_failures`, with no policies. `anon` and `authenticated` have all table, sequence, view and function privileges revoked, so the public key can't read or write anything.
- Only the server (service role) can call `submit_lead` and `set_lead_notification`. `lead_admin.recover_backup_lead` lives in a separate `lead_admin` schema that the Supabase API doesn't expose, and no API role (anon, authenticated or service_role) can use the schema or run it. Only the database owner can, from the SQL editor.
- No visitor IP address or browser fingerprint is stored. The per-instance rate limit uses a one-way hash of the IP, kept in memory for 10 minutes.
- Logs carry only `lead_id`, `form_id` and an error code. API errors name a field, never its value.
- Rate limits, in layers:
  - **Database (global, atomic):** at most 5 leads per email and per phone per hour. `submit_lead` takes transaction-level advisory locks on the email, phone and lead_id before counting, so concurrent requests can't slip past the limit. Tested: 40 simultaneous submissions for one email stored exactly 5 rows (the version without locks stored 18 to 39).
  - **Server (per instance only):** 8 submissions per visitor per 10 minutes, keyed by a one-way hash of the IP held in memory. Vercel runs many short-lived instances, so this is a speed bump, not a guarantee: a visitor spread across instances can exceed it, and it resets when an instance stops.
  - **Recommended global per-visitor limit:** a Vercel Firewall rate-limit rule (Firewall → Configure → New rule): if Request Path equals `/api/leads` and Method is POST, rate limit 10 requests per 60 seconds per IP, then deny (429). It runs at Vercel's edge for all instances and stores nothing in our database. Add a second rule for `/api/leads/email-result` (20 per 60 s). Check that your Vercel plan includes rate-limit rules.

## Email notifications and retries

- After a confirmed save, the browser sends the Web3Forms email. On a timeout, network error or 5xx reply it retries twice (after 1 s and 2.5 s). A 4xx reply such as 429 is not retried.
- The final result is recorded with `set_lead_notification`: `pending` → `sent` or `failed`; `failed` can later become `sent`; `sent` is final; `notification_attempts` counts reports.
- If the browser never reports (tab closed, offline), the row stays `pending`. After 15 minutes it shows in `lead_attention` as `email_unconfirmed`.
- The lead itself is always complete in the `leads` table, so an `email_failed` or `email_unconfirmed` lead is worked straight from the table. Automatic server-side resending isn't possible on the free Web3Forms plan (it only accepts browser calls); it would need a paid Web3Forms plan or another email service called from a scheduled job.

## Daily check and recovery (admin)

In Supabase SQL Editor:

```sql
select * from lead_attention order by created_at desc;
```

| issue | meaning | what to do |
|---|---|---|
| `save_failed` | The server couldn't save the lead. It may exist only as a `DATABASE_SAVE_FAILED` email. | Find the email with that `lead_id` and recover it (below). |
| `email_failed` | Saved, but the notification email failed. | Work the lead from the `leads` table. |
| `email_unconfirmed` | Saved, but no email result after 15 minutes. | Check the inbox; work it from the table if missing. |

Also search the lead inbox for `DATABASE_SAVE_FAILED`: if the database was fully down, the failure may not be listed in the view.

To recover a backup-only lead, copy its fields from the email into:

```sql
select lead_admin.recover_backup_lead(jsonb_build_object(
  'lead_id', '<lead_id from the email>',
  'form_id', '<form_id from the email>',
  'first_name', '…', 'last_name', '…', 'email', '…', 'phone', '<10 digits>',
  'state', '..', 'category', '…',
  'consent_given', true, 'consent_version', 'v1',
  'consent_text', '<exact consent text for that version, from src/lib/leads/consent.ts>',
  'environment', 'production'
));
```

It is idempotent by `lead_id`, marks the row `recovered_from_backup`, and closes the matching failure.

## Tests

- `npm run test:leads`: 32 unit tests for the server rules and the browser flow (fake data, no network).
- `supabase/tests/leads_security_test.sql`: 14 database checks (idempotency, rate limit, consent, RLS, anon/authenticated denied, recovery). Run only on a scratch database with Supabase-style roles, never on production.
