-- WeHelpFinance lead storage (Dec 2026 form audit, fix 2).
--
-- Run once in the Supabase SQL editor of the WeHelpFinance project,
-- AFTER supabase/pre_migration_inventory.sql shows no NAME CONFLICT.
--
-- Protection for anything else in the project:
-- • Every object here has its own whf_ name (Amit's Dec 21 decision,
--   Option A). The project's existing public.leads, agents,
--   lead_agent_routing, lead_audit_logs and sms_queue tables, and their
--   functions, triggers, policies and grants, are not touched.
-- • It only CREATES objects whose names start with whf_ (and the five
--   admin functions inside the new whf_lead_admin schema); it drops
--   nothing and changes no other table, function, policy, grant or bucket.
-- • The guard stops the whole script, before any change, if ANY object
--   whose name starts with whf_ (table, view, index, sequence, function,
--   schema or type) already exists and is not this migration's own
--   (marker comment 'wehelpfinance-leads'). The script runs in one
--   transaction, so a stop leaves the database exactly as it was.
-- • Rollback: supabase/rollback_20261220000000_create_leads.sql.
-- • It also stops on Postgres older than 15 (the view needs
--   security_invoker).
-- Safe to re-run on its own objects: tables are created only if missing,
-- functions and the view are replaced.

begin;

do $guard$
declare
  v_marker constant text := 'wehelpfinance-leads';
  r        record;
begin
  if current_setting('server_version_num')::int < 150000 then
    raise exception 'Stopped: Postgres 15 or newer is needed (found %). Nothing was changed.', current_setting('server_version');
  end if;

  -- Every existing object whose name starts with whf_ must be this
  -- migration's own (from an earlier run): a table or view carrying the
  -- marker, or an index or sequence that belongs to such a table.
  -- Anything else with a whf_ name stops the script before any change.
  for r in select c.oid, c.relkind, n.nspname || '.' || c.relname as name
             from pg_class c join pg_namespace n on n.oid = c.relnamespace
            where c.relname like 'whf\_%' loop
    if r.relkind in ('r', 'v') then
      if coalesce(obj_description(r.oid, 'pg_class'), '') <> v_marker then
        raise exception 'Stopped: % already exists and belongs to something else. Nothing was changed.', r.name;
      end if;
    elsif r.relkind = 'i' then
      if not exists (select 1 from pg_index x
                      where x.indexrelid = r.oid
                        and coalesce(obj_description(x.indrelid, 'pg_class'), '') = v_marker) then
        raise exception 'Stopped: index % already exists and belongs to something else. Nothing was changed.', r.name;
      end if;
    elsif r.relkind = 'S' then
      if not exists (select 1 from pg_depend d
                      where d.classid = 'pg_class'::regclass and d.objid = r.oid
                        and d.refclassid = 'pg_class'::regclass and d.deptype in ('a', 'i')
                        and coalesce(obj_description(d.refobjid, 'pg_class'), '') = v_marker) then
        raise exception 'Stopped: sequence % already exists and belongs to something else. Nothing was changed.', r.name;
      end if;
    else
      raise exception 'Stopped: % already exists and belongs to something else. Nothing was changed.', r.name;
    end if;
  end loop;

  for r in select p.oid, n.nspname || '.' || p.proname as name
             from pg_proc p join pg_namespace n on n.oid = p.pronamespace
            where p.proname like 'whf\_%' loop
    if coalesce(obj_description(r.oid, 'pg_proc'), '') <> v_marker then
      raise exception 'Stopped: function % already exists and belongs to something else. Nothing was changed.', r.name;
    end if;
  end loop;

  for r in select oid, nspname from pg_namespace where nspname like 'whf\_%' loop
    if coalesce(obj_description(r.oid, 'pg_namespace'), '') <> v_marker then
      raise exception 'Stopped: schema % already exists and belongs to something else. Nothing was changed.', r.nspname;
    end if;
  end loop;

  -- A stand-alone type with a whf_ name (not the row type of a whf_ table).
  for r in select t.typname from pg_type t
            where t.typname like 'whf\_%' and t.typrelid = 0 and t.typelem = 0 loop
    raise exception 'Stopped: type % already exists and belongs to something else. Nothing was changed.', r.typname;
  end loop;
end
$guard$;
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
--
-- Email notifications (Amit's Dec 20 final requirements)
-- • Every attempt to send a lead's Web3Forms email is logged, PII-free, in
--   whf_lead_notification_attempts, with the provider's answer: accepted,
--   failed, rate_limited or unconfirmed (no answer in time).
-- • whf_leads.notification_status keeps the latest state; "accepted" is final.
-- • The server's retry queue claims due notifications with
--   whf_claim_lead_notifications (row locks + a short lease, so two runs never
--   send the same lead at once) and records each try with
--   whf_record_lead_notification_attempt, which schedules the next retry.

-- ── whf_leads ───────────────────────────────────────────────────────
create table if not exists public.whf_leads (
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
  -- Web3Forms email notification state (see whf_lead_notification_attempts).
  notification_status      text        not null default 'pending'
                             check (notification_status in ('pending', 'accepted', 'failed', 'rate_limited',
                                                            'unconfirmed', 'handled_manually')),
  notification_subject     text        check (char_length(notification_subject) <= 200),
  notification_updated_at  timestamptz,
  notification_accepted_at timestamptz,
  notification_attempts    integer     not null default 0,
  notification_max_attempts integer    not null default 6,
  notification_next_at     timestamptz,           -- when the queue may try again
  notification_locked_until timestamptz,          -- a run is sending it until then
  notification_last_code   text        check (char_length(notification_last_code) <= 60),
  recovered_from_backup    boolean     not null default false,
  sales_status             text        not null default 'new'
                             check (sales_status in ('new', 'contacted', 'qualified', 'closed', 'invalid', 'test')),
  constraint whf_leads_consent_required check (
    form_id = 'contact_form'
    or (consent_given and consent_version is not null and consent_text is not null and consent_at is not null)
  ),
  constraint whf_leads_phone_required check (form_id = 'contact_form' or phone is not null)
);

create index if not exists whf_leads_created_at_idx on public.whf_leads (created_at desc);
create index if not exists whf_leads_email_created_idx on public.whf_leads (lower(email), created_at desc);
create index if not exists whf_leads_phone_created_idx on public.whf_leads (phone, created_at desc);
create index if not exists whf_leads_notification_idx on public.whf_leads (environment, notification_status, created_at)
  where notification_status not in ('accepted', 'handled_manually');

-- ── whf_lead_save_failures (no PII) ─────────────────────────────────────
-- One row per submission the server could not save. Holds only the lead
-- ID, form and error code, so it can be matched to the backup email
-- (subject starts with DATABASE_SAVE_FAILED and carries the same lead ID).
create table if not exists public.whf_lead_save_failures (
  id               bigint generated always as identity primary key,
  lead_id          uuid        not null,
  form_id          text,
  error_code       text        not null check (char_length(error_code) <= 60),
  environment      text        not null default 'production',
  created_at       timestamptz not null default now(),
  backup_email     text        check (backup_email in ('accepted', 'failed', 'rate_limited', 'unconfirmed', 'unknown')),
  resolved_at      timestamptz,
  resolution_note  text        check (char_length(resolution_note) <= 500)
);
create index if not exists whf_lead_save_failures_open_idx
  on public.whf_lead_save_failures (created_at) where resolved_at is null;
create index if not exists whf_lead_save_failures_lead_idx on public.whf_lead_save_failures (lead_id);

-- ── whf_lead_notification_attempts (no PII) ─────────────────────────────
-- One row per email attempt, for saved leads (kind notification) and for
-- DATABASE_SAVE_FAILED backups (kind backup). Holds the lead ID, who sent
-- it, the outcome, the HTTP status and Web3Forms' message with anything
-- that looks like an address or number removed before it is stored.
create table if not exists public.whf_lead_notification_attempts (
  id                bigint generated always as identity primary key,
  lead_id           uuid        not null,
  kind              text        not null check (kind in ('notification', 'backup')),
  channel           text        not null check (channel in ('browser', 'server', 'cron', 'admin')),
  attempt_no        integer     not null,
  outcome           text        not null check (outcome in ('accepted', 'failed', 'rate_limited', 'unconfirmed')),
  http_status       integer,
  code              text        check (char_length(code) <= 60),
  provider_message  text        check (char_length(provider_message) <= 160),
  created_at        timestamptz not null default now()
);
create index if not exists whf_lead_notification_attempts_lead_idx
  on public.whf_lead_notification_attempts (lead_id, created_at);

-- ── RLS and privileges ──────────────────────────────────────────────
alter table public.whf_leads              enable row level security;
alter table public.whf_lead_save_failures enable row level security;
alter table public.whf_lead_notification_attempts enable row level security;
-- No policies are created on purpose: anon and authenticated get nothing.
revoke all on table public.whf_leads              from anon, authenticated;
revoke all on table public.whf_lead_save_failures from anon, authenticated;
revoke all on sequence public.whf_leads_id_seq              from anon, authenticated;
revoke all on sequence public.whf_lead_save_failures_id_seq from anon, authenticated;
revoke all on table public.whf_lead_notification_attempts from anon, authenticated;
revoke all on sequence public.whf_lead_notification_attempts_id_seq from anon, authenticated;
grant select, insert, update on table public.whf_leads              to service_role;
grant select, insert, update on table public.whf_lead_save_failures to service_role;
grant select, insert on table public.whf_lead_notification_attempts to service_role;

-- ── whf_submit_lead: validated, idempotent, rate-limited insert ────────
-- Returns {status: inserted|existing|rate_limited, lead_id, possible_duplicate}.
-- • Same lead_id twice (retry / double submit) never creates a second row.
-- • More than 5 leads with the same email or phone in 1 hour → rate_limited.
-- • Same email or phone in the last 24 h → saved, flagged possible_duplicate.
create or replace function public.whf_submit_lead(p jsonb)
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
  if exists (select 1 from whf_leads where lead_id = v_lead_id) then
    return (select jsonb_build_object('status', 'existing', 'lead_id', v_lead_id,
                   'possible_duplicate', possible_duplicate, 'notification_status', notification_status)
              from whf_leads where lead_id = v_lead_id);
  end if;

  select count(*) into v_recent
    from whf_leads
   where environment = v_env
     and created_at > now() - interval '1 hour'
     and (lower(email) = v_email or (v_phone is not null and phone = v_phone));
  if v_recent >= 5 then
    return jsonb_build_object('status', 'rate_limited', 'lead_id', v_lead_id);
  end if;

  select lead_id into v_dup
    from whf_leads
   where environment = v_env
     and created_at > now() - interval '24 hours'
     and (lower(email) = v_email or (v_phone is not null and phone = v_phone))
   order by created_at desc
   limit 1;

  insert into whf_leads (
    lead_id, environment, form_id, category, lead_type, first_name, last_name, full_name,
    email, phone, state, debt_amount, loan_amount, tax_debt, credit_score, employment,
    irs_notice, in_collections, notes, message, tool_name, source_tool, lead_source,
    report_generated, report_printed, report_downloaded, page_url, page_type, landing_page,
    referrer, utm_source, utm_medium, utm_campaign, utm_term, utm_content, gclid, fbclid,
    consent_given, consent_version, consent_text, consent_at,
    possible_duplicate, duplicate_of, recovered_from_backup, notification_subject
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
    v_dup is not null, v_dup, coalesce((p->>'recovered_from_backup')::boolean, false),
    nullif(left(regexp_replace(coalesce(p->>'notification_subject', ''), '[\r\n\t]+', ' ', 'g'), 200), '')
  )
  on conflict (lead_id) do nothing
  returning lead_id into v_inserted;

  if v_inserted is null then
    -- Lost a race with an identical concurrent request: still one row.
    return (select jsonb_build_object('status', 'existing', 'lead_id', v_lead_id,
                   'possible_duplicate', possible_duplicate, 'notification_status', notification_status)
              from whf_leads where lead_id = v_lead_id);
  end if;

  return jsonb_build_object('status', 'inserted', 'lead_id', v_lead_id, 'possible_duplicate', v_dup is not null);
end;
$$;

-- ── whf_record_lead_notification_attempt ───────────────────────────────
-- Log one email attempt and update the lead (kind notification) or the
-- save-failure row (kind backup). Returns false if the lead is unknown.
-- • accepted is final: a later failure report never overwrites it.
-- • Otherwise the next try is scheduled 1, 5, 15, 60, 240 minutes after
--   attempts 1–5 (65 minutes after a 429), until notification_max_attempts.
-- • A report from the browser (browser email mode) schedules no retry:
--   the lead shows as email_failed / email_unconfirmed for a person.
-- • Not retryable (e.g. Web3Forms refused the message): no next try; the
--   lead shows as email_failed in whf_lead_attention for a person to act on.
create or replace function public.whf_record_lead_notification_attempt(
  p_lead_id     uuid,
  p_kind        text,
  p_channel     text,
  p_outcome     text,
  p_http_status integer default null,
  p_code        text    default null,
  p_message     text    default null,
  p_retryable   boolean default true,
  p_environment text    default 'production',
  p_release     boolean default true   -- false while the same run will retry at once
)
returns boolean
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_attempts integer;
  v_max      integer;
  v_status   text;
  v_n        integer;
begin
  if p_kind not in ('notification', 'backup')
     or p_channel not in ('browser', 'server', 'cron', 'admin')
     or p_outcome not in ('accepted', 'failed', 'rate_limited', 'unconfirmed') then
    raise exception 'invalid attempt' using errcode = '22023';
  end if;

  if p_kind = 'notification' then
    select notification_attempts, notification_max_attempts, notification_status
      into v_attempts, v_max, v_status
      from whf_leads where lead_id = p_lead_id
       for update;
    if not found then
      return false;
    end if;
    insert into whf_lead_notification_attempts (lead_id, kind, channel, attempt_no, outcome, http_status, code, provider_message)
    values (p_lead_id, 'notification', p_channel, v_attempts + 1, p_outcome, p_http_status,
            left(p_code, 60), left(p_message, 160));
    update whf_leads
       set notification_attempts    = v_attempts + 1,
           notification_updated_at  = now(),
           notification_last_code   = left(p_code, 60),
           notification_status      = case when v_status in ('accepted', 'handled_manually') then v_status
                                           else p_outcome end,
           notification_accepted_at = case when p_outcome = 'accepted' then coalesce(notification_accepted_at, now())
                                           else notification_accepted_at end,
           notification_locked_until = case when p_outcome = 'accepted' or p_release then null
                                            else notification_locked_until end,
           notification_next_at     = case
             when p_outcome = 'accepted' or v_status in ('accepted', 'handled_manually') then null
             when not p_retryable or v_attempts + 1 >= v_max then null
             -- A browser report schedules nothing: no server queue sends in
             -- browser email mode. Requeue it by hand if needed.
             when p_channel = 'browser' then null
             when p_outcome = 'rate_limited' then now() + interval '65 minutes'
             else now() + make_interval(mins => (array[1, 5, 15, 60, 240])[least(v_attempts + 1, 5)])
           end
     where lead_id = p_lead_id;
    return true;
  end if;

  -- Backup email for a lead the server could not save.
  select count(*) into v_n from whf_lead_notification_attempts where lead_id = p_lead_id and kind = 'backup';
  insert into whf_lead_notification_attempts (lead_id, kind, channel, attempt_no, outcome, http_status, code, provider_message)
  values (p_lead_id, 'backup', p_channel, v_n + 1, p_outcome, p_http_status, left(p_code, 60), left(p_message, 160));
  update whf_lead_save_failures
     set backup_email = case when backup_email = 'accepted' then 'accepted' else p_outcome end
   where lead_id = p_lead_id and resolved_at is null;
  get diagnostics v_n = row_count;
  if v_n = 0 then
    -- The browser couldn't reach the server at all, so there was no failure
    -- row yet. Add one so the backup-only lead shows in whf_lead_attention.
    insert into whf_lead_save_failures (lead_id, error_code, environment, backup_email)
    values (p_lead_id, 'reported_by_browser',
            case when p_environment in ('production', 'preview', 'development') then p_environment else 'production' end,
            p_outcome);
  end if;
  return true;
end;
$$;

-- ── whf_claim_lead_notifications: what the server should send now ──────
-- Locks the due leads (skipping any another run holds) and leases them for
-- p_lease_seconds, so two runs never send the same lead at the same time.
-- With p_lead_id: just that lead (right after its save, or an admin retry;
-- p_force ignores the schedule and the attempt limit, never "accepted").
-- Without: leads from the last 14 days whose retry is due, plus leads still
-- "pending" 3 minutes after they were saved (the first send never ran).
create or replace function public.whf_claim_lead_notifications(
  p_environment   text,
  p_lead_id       uuid    default null,
  p_limit         integer default 20,
  p_force         boolean default false,
  p_lease_seconds integer default 180
)
returns setof jsonb
language sql
security invoker
set search_path = public, pg_temp
as $$
  with due as (
    select l.id
      from whf_leads l
     where l.environment = p_environment
       and l.notification_status not in ('accepted', 'handled_manually')
       and (l.notification_locked_until is null or l.notification_locked_until < now())
       and (case when p_lead_id is not null then l.lead_id = p_lead_id
                 else l.created_at > now() - interval '14 days' end)
       and ((p_force and p_lead_id is not null)
            or (l.notification_attempts < l.notification_max_attempts
                and ((l.notification_next_at is not null and l.notification_next_at <= now())
                     or (l.notification_status = 'pending'
                         and (p_lead_id is not null or l.created_at < now() - interval '3 minutes')))))
     order by l.created_at
     limit least(greatest(p_limit, 1), 100)
       for update of l skip locked
  )
  update whf_leads l
     set notification_locked_until = now() + make_interval(secs => least(greatest(p_lease_seconds, 30), 900))
    from due
   where l.id = due.id
  returning to_jsonb(l) - 'id';
$$;

-- ── whf_lead_db_ping: cheap read for the daily cron (keeps the project active)
create or replace function public.whf_lead_db_ping()
returns boolean
language sql
security invoker
set search_path = public, pg_temp
as $$ select count(*) >= 0 from (select 1 from whf_leads limit 1) s; $$;

-- ── whf_lead_admin schema: administrator-only tools ────────────────────
-- Not exposed through the Supabase API (not in the API's exposed schemas),
-- and no API role may even use the schema. Run these from the SQL editor,
-- which connects as the database owner.
create schema if not exists whf_lead_admin;
revoke all on schema whf_lead_admin from public, anon, authenticated, service_role;

-- recover_backup_lead: re-enter a lead that exists only as a
-- DATABASE_SAVE_FAILED backup email (see docs/lead-database.md).
-- Idempotent by lead_id; marks the matching failure row resolved.
create or replace function whf_lead_admin.recover_backup_lead(p jsonb, p_note text default 'recovered from backup email')
returns jsonb
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_result jsonb;
begin
  v_result := public.whf_submit_lead(p || jsonb_build_object('recovered_from_backup', true));
  if v_result->>'status' in ('inserted', 'existing') then
    update public.whf_lead_save_failures
       set resolved_at = now(), resolution_note = left(p_note, 500)
     where lead_id = (p->>'lead_id')::uuid and resolved_at is null;
  end if;
  return v_result;
end;
$$;

revoke all on function whf_lead_admin.recover_backup_lead(jsonb, text) from public, anon, authenticated, service_role;


-- requeue_lead_notification: send this lead's email again through the
-- queue (allows 3 more attempts beyond those already made).
create or replace function whf_lead_admin.requeue_lead_notification(p_lead_id uuid)
returns boolean
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare v_n integer;
begin
  update public.whf_leads
     set notification_max_attempts = greatest(notification_max_attempts, notification_attempts + 3),
         notification_next_at      = now(),
         notification_locked_until = null
   where lead_id = p_lead_id
     and notification_status not in ('accepted', 'handled_manually');
  get diagnostics v_n = row_count;
  return v_n = 1;
end;
$$;

-- requeue_failed_notifications: the same for every lead from the last
-- p_days days whose email was never accepted. Returns how many.
create or replace function whf_lead_admin.requeue_failed_notifications(p_days integer default 7)
returns integer
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare v_n integer;
begin
  update public.whf_leads
     set notification_max_attempts = greatest(notification_max_attempts, notification_attempts + 3),
         notification_next_at      = now(),
         notification_locked_until = null
   where created_at > now() - make_interval(days => p_days)
     and notification_status in ('failed', 'rate_limited', 'unconfirmed', 'pending')
     and created_at < now() - interval '3 minutes';
  get diagnostics v_n = row_count;
  return v_n;
end;
$$;

-- mark_lead_handled: a person has dealt with this lead some other way
-- (e.g. called them straight from the whf_leads table). Stops retries and
-- takes the lead off whf_lead_attention. The attempt history stays.
create or replace function whf_lead_admin.mark_lead_handled(p_lead_id uuid, p_note text default 'handled manually')
returns boolean
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare v_n integer;
begin
  update public.whf_leads
     set notification_status    = 'handled_manually',
         notification_next_at   = null,
         notification_last_code = left('manual: ' || coalesce(p_note, ''), 60),
         notification_updated_at = now()
   where lead_id = p_lead_id
     and notification_status <> 'accepted';
  get diagnostics v_n = row_count;
  return v_n = 1;
end;
$$;

-- resolve_save_failure: close a save failure that needs no recovery (for
-- example the backup email shows a test or junk submission).
create or replace function whf_lead_admin.resolve_save_failure(p_lead_id uuid, p_note text)
returns integer
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare v_n integer;
begin
  update public.whf_lead_save_failures
     set resolved_at = now(), resolution_note = left(p_note, 500)
   where lead_id = p_lead_id and resolved_at is null;
  get diagnostics v_n = row_count;
  return v_n;
end;
$$;

revoke all on all functions in schema whf_lead_admin from public, anon, authenticated, service_role;

revoke all on function public.whf_submit_lead(jsonb)                   from public, anon, authenticated;
revoke all on function public.whf_record_lead_notification_attempt(uuid, text, text, text, integer, text, text, boolean, text, boolean)
  from public, anon, authenticated;
revoke all on function public.whf_claim_lead_notifications(text, uuid, integer, boolean, integer) from public, anon, authenticated;
revoke all on function public.whf_lead_db_ping()                       from public, anon, authenticated;
grant execute on function public.whf_submit_lead(jsonb)                to service_role;
grant execute on function public.whf_record_lead_notification_attempt(uuid, text, text, text, integer, text, text, boolean, text, boolean)
  to service_role;
grant execute on function public.whf_claim_lead_notifications(text, uuid, integer, boolean, integer) to service_role;
grant execute on function public.whf_lead_db_ping()                    to service_role;

-- ── whf_lead_attention: admin view of what needs a look ────────────────
-- • save_failed: the server couldn't save; the lead may exist only as a
--   DATABASE_SAVE_FAILED backup email. Recover it, then it drops off.
-- • email_retrying: saved; the email hasn't been accepted yet and another
--   try is scheduled (server email mode).
-- • email_failed: saved; the email was not accepted and no more automatic
--   tries are left. Requeue it or work the lead from the whf_leads table.
-- • email_unconfirmed: saved; no confirmed answer from Web3Forms (the
--   browser never reported back after 15 minutes, or the request timed out).
create or replace view public.whf_lead_attention
with (security_invoker = true)
as
select 'save_failed'::text as issue, f.lead_id, f.form_id, f.created_at,
       f.error_code || '; backup email: ' || coalesce(f.backup_email, 'unknown') as detail, f.environment
  from whf_lead_save_failures f
 where f.resolved_at is null
   and not exists (select 1 from whf_leads l where l.lead_id = f.lead_id)
union all
select case when l.notification_next_at is not null then 'email_retrying'
            when l.notification_status in ('pending', 'unconfirmed') then 'email_unconfirmed'
            else 'email_failed' end,
       l.lead_id, l.form_id, l.created_at,
       l.notification_status || ' after ' || l.notification_attempts || ' attempt(s); last: '
         || coalesce(l.notification_last_code, 'none'),
       l.environment
  from whf_leads l
 where l.notification_status in ('failed', 'rate_limited', 'unconfirmed')
    or (l.notification_status = 'pending' and l.created_at < now() - interval '15 minutes');

revoke all on public.whf_lead_attention from public, anon, authenticated;
grant select on public.whf_lead_attention to service_role;

-- ── Ownership markers (read by the guard at the top on a re-run) ────
comment on table  public.whf_leads                      is 'wehelpfinance-leads';
comment on table  public.whf_lead_save_failures         is 'wehelpfinance-leads';
comment on table  public.whf_lead_notification_attempts is 'wehelpfinance-leads';
comment on view   public.whf_lead_attention             is 'wehelpfinance-leads';
comment on schema whf_lead_admin                        is 'wehelpfinance-leads';
comment on function public.whf_submit_lead(jsonb)       is 'wehelpfinance-leads';
comment on function public.whf_record_lead_notification_attempt(uuid, text, text, text, integer, text, text, boolean, text, boolean)
  is 'wehelpfinance-leads';
comment on function public.whf_claim_lead_notifications(text, uuid, integer, boolean, integer) is 'wehelpfinance-leads';
comment on function public.whf_lead_db_ping()           is 'wehelpfinance-leads';

commit;
