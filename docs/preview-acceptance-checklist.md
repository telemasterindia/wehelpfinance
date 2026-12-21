# PR 39 preview acceptance test (browser email mode)

Run this on the PR 39 **preview** deployment after production setup steps 1–5 in `docs/lead-database.md` (collision check, migration, Vercel variables, redeploy). It exercises what the automated tests can't: the real `/api/leads` routes, the real Supabase REST calls, real Web3Forms email receipt, real GA4 and the real recovery steps.

**Fake leads only.**
- First name `TEST`, last name `Lead1` to `Lead5` (one per form), email `test.lead1@example.com` to `test.lead5@example.com`.
- Phone `212-555-0101` to `212-555-0105`. Numbers 555-0100 to 555-0199 are reserved for fiction.
- Contact-form message: "Acceptance test, please ignore".

Every test email lands in the live lead inbox with the subject starting **[TEST — not a real lead]** and a line "test_lead: YES — fake test submission, do not contact". Tell whoever reads that inbox before you start. About 15–20 test emails count toward the Web3Forms free plan's 250 a month. Preview rows are stored with `environment = 'preview'` and never appear in the production daily review.

## Before you start

- **Preview address:** the "Preview" link in the Vercel comment on PR 39, or Vercel → Deployments → the latest `claude/form-reliability-fixes` deployment → Visit. Call it `<preview>` below.
- **Browser:** Chrome, with DevTools open (F12) on the **Network** tab.
- **GA4:** open https://tagassistant.google.com, connect it to `<preview>`, and keep GA4 → Admin → DebugView open in another tab.
- **Supabase:** have the SQL Editor open for the checks below.

Check query, used after each form (replace the email):

```sql
select lead_id, form_id, environment, created_at, page_url, consent_given, consent_version,
       left(consent_text, 60) as consent_start, consent_at, notification_status, notification_attempts
  from whf_leads where email = 'test.lead1@example.com';
select channel, outcome, http_status, code from whf_lead_notification_attempts
 where lead_id = '<lead_id from above>' order by id;
```

## A. Happy path: each of the five forms

| # | Form | Where | Fields |
|---|---|---|---|
| 1 | Main lead form | `<preview>/get-help` | 2 steps: category, state, debt amount → name, email, phone, consent |
| 2 | City guide form | `<preview>/debt-settlement/dallas` | first name, email, phone, debt amount, consent |
| 3 | Inline consultation card | `<preview>/financial-tools/budget-planner`: fill the planner, then the card under the results | name, email, phone, state, consent |
| 4 | Report consultation popup | Same page: click **Print Report** or **Download Report**, close the print dialog; the popup opens | full name, email, phone, consent |
| 5 | Contact form | `<preview>/contact` | name, email, message (no consent box) |

For each form, tick every line:

- [ ] Submit shows the normal success (forms 1–2 go to `/thank-you`).
- [ ] Network tab: `POST /api/leads` returned **200** with `"saved":true` and `"email_mode":"browser"`.
- [ ] Network tab: `POST https://api.web3forms.com/submit` returned **200** with `"success":true`, then `POST /api/leads/email-result` returned 200.
- [ ] Supabase: exactly **one** row, `form_id` correct, `environment = preview`, `page_url` is the page you were on.
- [ ] Forms 1–4: `consent_given = true`, `consent_version = v1`, `consent_text` starts with the same words as the checkbox text on the page, and `consent_at` is set. Form 5: `consent_given = false`.
- [ ] Supabase: `notification_status = accepted`; attempts show `browser | accepted`.
- [ ] Inbox: one email with the **[TEST — not a real lead]** subject. It shows the fields you typed, `database_status: SAVED`, the same lead ID, the source page and the form ID. (Accepted by Web3Forms and seen in the inbox is the only proof of receipt.)
- [ ] GA4: forms 1–4 show **exactly one** `generate_lead` with `form_id` and `lead_id`; form 5 shows `contact_form_submit` and **no** `generate_lead`.

## B. Failure and recovery (main lead form is enough; repeat on others if time allows)

Use a new email and phone for each test, e.g. `test.fail1@example.com` / 212-555-0111.

**B1. Invalid input.**
- Enter phone `555-123-4567` → a field error shows.
- [ ] No row, no email, no `generate_lead`.

**B2. Double click.**
- Click submit twice as fast as you can.
- [ ] One row.
- [ ] One email.
- [ ] One `generate_lead`.
- Note: going Back and filling the form again is a new submission. It makes a second row, flagged `possible_duplicate = true`, and sends a second email. That is expected.

**B3. Email fails, lead saved.**
- DevTools → Network → right-click any request → **Block request domain** → `api.web3forms.com`. Submit.
- [ ] Success still shows (the lead is saved).
- [ ] `notification_status = failed`.
- [ ] No email arrives.
- Run the daily query from `docs/lead-database.md` with `where environment = 'preview'`.
- [ ] The lead shows as `email_failed`.
- Run `select whf_lead_admin.mark_lead_handled('<lead_id>', 'acceptance test');`.
- [ ] It leaves the list.
- Unblock the domain afterwards (Network request blocking panel → untick).

**B4. Database save fails: backup email and recovery.**
- DevTools → Network → **Request blocking** → add the exact URL `<preview>/api/leads` (exact, so `/api/leads/email-result` still works). Submit.
- [ ] The page says "We couldn't confirm that your request was saved… please call us at (718) 360-4806"; no success screen.
- [ ] No `generate_lead`.
- [ ] Inbox: email with subject **[TEST — not a real lead] DATABASE_SAVE_FAILED — …** and the lead ID.
- [ ] `select * from whf_lead_attention where environment='preview';` shows it as `save_failed` with "backup email: accepted".
  - If Chrome's block also caught `/api/leads/email-result`, the row won't be listed. The backup email is then the only record, which is the case the daily inbox search for DATABASE_SAVE_FAILED covers.
- Recover it with the `recover_backup_lead` template in `docs/lead-database.md` (`environment` = `preview`), using the values from that email.
- [ ] The row exists, `recovered_from_backup = true`, and it's gone from the list.
- Remove the blocked URL afterwards.

**B5. Visitor closes the tab right after submitting (the known limitation).**
- DevTools → Network → throttling **Slow 3G**. Submit and close the tab immediately.
- [ ] The row is saved.
- Then either:
  - the email arrives and the status is `accepted`; or
  - no email arrives, the status stays `pending`, and after 15 minutes it shows as `email_unconfirmed`.
- [ ] Either outcome is the expected browser-mode behaviour. Write down which one happened.

**B6. Lost connection, then retry.**
- DevTools → Network → **Offline**. Submit: the "couldn't confirm" message shows.
- Set back to **No throttling** and press submit again on the same form, without reloading. The form keeps the same lead ID.
- [ ] One row.
- [ ] One `generate_lead`, after the second submit only.

## C. Server checks

- [ ] `curl -X POST <preview>/api/leads -H 'Content-Type: application/json' -d '{}'` returns 403. Requests from another site are refused.
- [ ] Vercel → the preview deployment → **Logs**: lines start `[lead-…]` and contain only lead IDs, form IDs and codes. No names, emails or phones.

## Results

| Test | Form 1 | Form 2 | Form 3 | Form 4 | Form 5 | Notes |
|---|---|---|---|---|---|---|
| A happy path |  |  |  |  |  |  |
| B1 invalid |  |  |  |  |  |  |
| B2 duplicate |  |  |  |  |  |  |
| B3 email fails |  |  |  |  |  |  |
| B4 DB fails + recovery |  |  |  |  |  |  |
| B5 tab closed |  |  |  |  |  |  |
| B6 offline + retry |  |  |  |  |  |  |
| C server checks | – | – | – | – | – |  |

Passing means every ticked line holds. B5 passes with either outcome, as long as the lead is saved. Any failure: stop, don't merge, and send the row and the Network-tab screenshot.

## After the test

- Optional, to keep test rows out of sales views: `update whf_leads set sales_status = 'test' where environment = 'preview';`. This changes only preview test rows.
- Re-enable normal network settings in DevTools.
