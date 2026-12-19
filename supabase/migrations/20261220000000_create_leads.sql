-- WeHelpFinance lead storage (Dec 2026 form audit, fix 2).
--
-- Run once in the Supabase SQL editor of the WeHelpFinance project.
-- Safe to re-run: every object is created only if missing, and functions
-- are replaced.
--
-- Security model
-- • Only the website's server writes here, using the service-role key
--   (server-side env var, never sent to the browser). The service role
--   bypasses RLS.
-- • RLS is ON for every table and there are NO policies for anon or
--   authenticated, and their table/function privileges are revoked, so
--   the public (anon) key can neither read nor write leads.
-- • Staff read leads in the Supabase dashboard (table editor / SQL
--   editor), which runs as the database owner.
-- • No visitor IP address or browser fingerprint is stored.

-- ── leads ───────────────────────────────────────────────────────────
create table if not exists public.leads (
  id                       bigint generated always as identity primary key,
  lead_id                  uuid        not null unique,      -- client-generated idempotency key
  created_at               timestamptz not null default now(), -- server time
  environment              text        not null default 'production'
                             check (environment in ('production', 'preview', 'development')),
  form_id                  text        not null
                             check (form_id in ('main_lead_form', 'city_guide_form', 'inline_consultation_card',
                                                'report_consultation_popup', 'contact_form')),
  category                 text        check (char_length(category) <= 40),
  lead_type                text        check (char_length(lead_type) <= 60),
  first_name               text        check (char_length(first_name) <= 80),
  last_name                text        check (char_length(last_name) <= 80),
  full_name                text        check (char_length(full_name) <= 160),
  email                    text        not null check (char_length(email) between 5 and 254),
  phone                    text        check (phone ~ '^[2-9][0-9]{2}[2-9][0-9]{6}$'),  -- 10 digits, US
  state                    text        check (state ~ '^[A-Z]{2}$'),
  debt_amount              text        check (char_length(debt_amount) <= 40),
  loan_amount              text        check (char_length(loan_amount) <= 40),
  tax_debt                 text        check (char_length(tax_debt) <= 40),
  credit_score             text        check (char_length(credit_score) <= 40),
  employment               text        check (char_length(employment) <= 40),
  irs_notice               text        check (char_length(irs_notice) <= 20),
  in_collections           text        check (char_length(in_collections) <= 20),
  notes                    text        check (char_length(notes) <= 500),
  message                  text        check (char_length(message) <= 5000),   -- contact form only
  tool_name                text        check (char_length(tool_name) <= 80),
  source_tool              text        check (char_length(source_tool) <= 120),
  lead_source              text        check (char_length(lead_source) <= 120),
  report_generated         boolean,
  report_printed           boolean,
  report_downloaded        boolean,
  page_url                 text        check (char_length(page_url) <= 2000),
  page_type                text        check (char_length(page_type) <= 40),
  landing_page             text        check (char_length(landing_page) <= 2000),
  referrer                 text        check (char_length(referrer) <= 2000),
  utm_source               text        check (char_length(utm_source) <= 200),
  utm_medium               text        check (char_length(utm_medium) <= 200),
  utm_campaign             text        check (char_length(utm_campaign) <= 200),
  utm_term                 text        check (char_length(utm_term) <= 200),
  utm_content              text        check (char_length(utm_content) <= 200),
  gclid                    text        check (char_length(gclid) <= 300),
  fbclid                   text        check (char_length(fbclid) <= 300),
  -- TCPA consent evidence: version, the exact text shown, and server time.
  consent_given            boolean     not null default false,
  consent_version          text,
  consent_text             text,
  consent_at               timestamptz,
  possible_duplicate       boolean     not null default false,
  duplicate_of             uuid,
  -- Did the Web3Forms email notification go out?
  notification_status      text        not null default 'pending'
                             check (notification_status in ('pending', 'sent', 'failed')),
  notification_updated_at  timestamptz,
  notification_attempts    integer     not null default 0,
  recovered_from_backup    boolean     not null default false,
  sales_status             text        not null default 'new'
                             check (sales_status in ('new', 'contacted', 'qualified', 'closed', 'invalid', 'test')),
  constraint leads_consent_required check (
    form_id = 'contact_form'
    or (consent_given and consent_version is not null and consent_text is not null and consent_at is not null)
  ),
  constraint leads_phone_required check (form_id = 'contact_form' or phone is not null)
);

create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_email_created_idx on public.leads (lower(email), created_at desc);
create index if not exists leads_phone_created_idx on public.leads (phone, created_at desc);
create index if not exists leads_notification_idx on public.leads (notification_status, created_at)
  where notification_status <> 'sent';

-- ── lead_save_failures (no PII) ─────────────────────────────────────
-- One row per submission the server could not save. Holds only the lead
-- ID, form and error code, so it can be matched to the backup email
-- (subject starts with DATABASE_SAVE_FAILED and carries the same lead ID).
create table if not exists public.lead_save_failures (
  id               bigint generated always as identity primary key,
  lead_id          uuid        not null,
  form_id          text,
  error_code       text        not null check (char_length(error_code) <= 60),
  environment      text        not null default 'production',
  created_at       timestamptz not null default now(),
  backup_email     text        check (backup_email in ('sent', 'failed', 'unknown')),
  resolved_at      timestamptz,
  resolution_note  text        check (char_length(resolution_note) <= 500)
);
create index if not exists lead_save_failures_open_idx
  on public.lead_save_failures (created_at) where resolved_at is null;

-- ── RLS and privileges ──────────────────────────────────────────────
alter table public.leads              enable row level security;
alter table public.lead_save_failures enable row level security;
-- No policies are created on purpose: anon and authenticated get nothing.
revoke all on table public.leads              from anon, authenticated;
revoke all on table public.lead_save_failures from anon, authenticated;
revoke all on sequence public.leads_id_seq              from anon, authenticated;
revoke all on sequence public.lead_save_failures_id_seq from anon, authenticated;
grant select, insert, update on table public.leads              to service_role;
grant select, insert, update on table public.lead_save_failures to service_role;

-- ── submit_lead: validated, idempotent, rate-limited insert ────────
-- Returns {status: inserted|existing|rate_limited, lead_id, possible_duplicate}.
-- • Same lead_id twice (retry / double submit) never creates a second row.
-- • More than 5 leads with the same email or phone in 1 hour → rate_limited.
-- • Same email or phone in the last 24 h → saved, flagged possible_duplicate.
create or replace function public.submit_lead(p jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_lead_id   uuid := (p->>'lead_id')::uuid;
  v_email     text := lower(trim(p->>'email'));
  v_phone     text := nullif(p->>'phone', '');
  v_env       text := coalesce(nullif(p->>'environment', ''), 'production');
  v_recent    integer;
  v_dup       uuid;
  v_inserted  uuid;
begin
  if v_lead_id is null then
    raise exception 'lead_id is required' using errcode = '22023';
  end if;

  -- Serialise every submission for the same email or phone (and the same
  -- lead_id) until this transaction ends, so the hourly count, the
  -- duplicate check and the insert below act as one step. Without this,
  -- two concurrent requests could both count 4 and both insert a 5th+6th.
  -- Locks are taken in a fixed order so two requests can't deadlock.
  perform pg_advisory_xact_lock(k)
     from (select distinct hashtextextended(x, 0) as k
             from unnest(array['lead:' || v_lead_id::text,
                               'email:' || v_env || ':' || v_email,
                               'phone:' || v_env || ':' || v_phone]) as x
            where x is not null
            order by 1) locks;

  -- Idempotency first: a retry of a saved lead is a success, not a duplicate.
  if exists (select 1 from leads where lead_id = v_lead_id) then
    return jsonb_build_object('status', 'existing', 'lead_id', v_lead_id,
      'possible_duplicate', (select possible_duplicate from leads where lead_id = v_lead_id));
  end if;

  select count(*) into v_recent
    from leads
   where environment = v_env
     and created_at > now() - interval '1 hour'
     and (lower(email) = v_email or (v_phone is not null and phone = v_phone));
  if v_recent >= 5 then
    return jsonb_build_object('status', 'rate_limited', 'lead_id', v_lead_id);
  end if;

  select lead_id into v_dup
    from leads
   where environment = v_env
     and created_at > now() - interval '24 hours'
     and (lower(email) = v_email or (v_phone is not null and phone = v_phone))
   order by created_at desc
   limit 1;

  insert into leads (
    lead_id, environment, form_id, category, lead_type, first_name, last_name, full_name,
    email, phone, state, debt_amount, loan_amount, tax_debt, credit_score, employment,
    irs_notice, in_collections, notes, message, tool_name, source_tool, lead_source,
    report_generated, report_printed, report_downloaded, page_url, page_type, landing_page,
    referrer, utm_source, utm_medium, utm_campaign, utm_term, utm_content, gclid, fbclid,
    consent_given, consent_version, consent_text, consent_at,
    possible_duplicate, duplicate_of, recovered_from_backup
  ) values (
    v_lead_id, v_env, p->>'form_id', nullif(p->>'category', ''), nullif(p->>'lead_type', ''),
    nullif(p->>'first_name', ''), nullif(p->>'last_name', ''), nullif(p->>'full_name', ''),
    v_email, v_phone, nullif(p->>'state', ''), nullif(p->>'debt_amount', ''),
    nullif(p->>'loan_amount', ''), nullif(p->>'tax_debt', ''), nullif(p->>'credit_score', ''),
    nullif(p->>'employment', ''), nullif(p->>'irs_notice', ''), nullif(p->>'in_collections', ''),
    nullif(p->>'notes', ''), nullif(p->>'message', ''), nullif(p->>'tool_name', ''),
    nullif(p->>'source_tool', ''), nullif(p->>'lead_source', ''),
    (p->>'report_generated')::boolean, (p->>'report_printed')::boolean, (p->>'report_downloaded')::boolean,
    nullif(p->>'page_url', ''), nullif(p->>'page_type', ''), nullif(p->>'landing_page', ''),
    nullif(p->>'referrer', ''), nullif(p->>'utm_source', ''), nullif(p->>'utm_medium', ''),
    nullif(p->>'utm_campaign', ''), nullif(p->>'utm_term', ''), nullif(p->>'utm_content', ''),
    nullif(p->>'gclid', ''), nullif(p->>'fbclid', ''),
    coalesce((p->>'consent_given')::boolean, false), nullif(p->>'consent_version', ''),
    nullif(p->>'consent_text', ''),
    case when coalesce((p->>'consent_given')::boolean, false) then now() end,
    v_dup is not null, v_dup, coalesce((p->>'recovered_from_backup')::boolean, false)
  )
  on conflict (lead_id) do nothing
  returning lead_id into v_inserted;

  if v_inserted is null then
    -- Lost a race with an identical concurrent request: still one row.
    return jsonb_build_object('status', 'existing', 'lead_id', v_lead_id,
      'possible_duplicate', (select possible_duplicate from leads where lead_id = v_lead_id));
  end if;

  return jsonb_build_object('status', 'inserted', 'lead_id', v_lead_id, 'possible_duplicate', v_dup is not null);
end;
$$;

-- ── set_lead_notification: record whether the email went out ───────
-- 'sent' is final. 'failed' can later become 'sent' when a retry works.
-- Every report counts as one attempt. Returns false if nothing changed.
create or replace function public.set_lead_notification(p_lead_id uuid, p_status text)
returns boolean
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_count integer;
begin
  if p_status not in ('sent', 'failed') then
    raise exception 'invalid status' using errcode = '22023';
  end if;
  update leads
     set notification_status   = p_status,
         notification_updated_at = now(),
         notification_attempts = notification_attempts + 1
   where lead_id = p_lead_id
     and notification_status <> 'sent'
     and (p_status = 'sent' or notification_status = 'pending' or notification_status = 'failed');
  get diagnostics v_count = row_count;
  return v_count = 1;
end;
$$;

-- ── lead_admin schema: administrator-only tools ────────────────────
-- Not exposed through the Supabase API (not in the API's exposed schemas),
-- and no API role may even use the schema. Run these from the SQL editor,
-- which connects as the database owner.
create schema if not exists lead_admin;
revoke all on schema lead_admin from public, anon, authenticated, service_role;

-- recover_backup_lead: re-enter a lead that exists only as a
-- DATABASE_SAVE_FAILED backup email (see docs/lead-database.md).
-- Idempotent by lead_id; marks the matching failure row resolved.
create or replace function lead_admin.recover_backup_lead(p jsonb, p_note text default 'recovered from backup email')
returns jsonb
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_result jsonb;
begin
  v_result := public.submit_lead(p || jsonb_build_object('recovered_from_backup', true));
  if v_result->>'status' in ('inserted', 'existing') then
    update public.lead_save_failures
       set resolved_at = now(), resolution_note = left(p_note, 500)
     where lead_id = (p->>'lead_id')::uuid and resolved_at is null;
  end if;
  return v_result;
end;
$$;

revoke all on function lead_admin.recover_backup_lead(jsonb, text) from public, anon, authenticated, service_role;

-- Clean up the earlier draft location of this function, if it was created.
drop function if exists public.recover_backup_lead(jsonb, text);

revoke all on function public.submit_lead(jsonb)                   from public, anon, authenticated;
revoke all on function public.set_lead_notification(uuid, text)    from public, anon, authenticated;
grant execute on function public.submit_lead(jsonb)                to service_role;
grant execute on function public.set_lead_notification(uuid, text) to service_role;

-- ── lead_attention: admin view of what needs a look ────────────────
-- • save_failed: the server couldn't save; the lead may exist only as a
--   DATABASE_SAVE_FAILED backup email. Recover it, then it drops off.
-- • email_failed / email_unconfirmed: saved, but the notification email
--   failed or never reported back after 15 minutes. Work it from here.
create or replace view public.lead_attention
with (security_invoker = true)
as
select 'save_failed'::text as issue, f.lead_id, f.form_id, f.created_at, f.error_code as detail, f.environment
  from lead_save_failures f
 where f.resolved_at is null
   and not exists (select 1 from leads l where l.lead_id = f.lead_id)
union all
select case when l.notification_status = 'failed' then 'email_failed' else 'email_unconfirmed' end,
       l.lead_id, l.form_id, l.created_at, l.notification_status, l.environment
  from leads l
 where l.notification_status = 'failed'
    or (l.notification_status = 'pending' and l.created_at < now() - interval '15 minutes');

revoke all on public.lead_attention from public, anon, authenticated;
grant select on public.lead_attention to service_role;
