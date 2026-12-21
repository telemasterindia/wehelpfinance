-- ROLLBACK for supabase/migrations/20261220000000_create_leads.sql (PR 39).
-- Removes ONLY the whf_ objects that migration created. It is kept outside
-- supabase/migrations on purpose, so no tool runs it by itself.
-- Run it only on Amit's approval, and only:
--   1. after the website no longer writes to whf_ tables (the deployment
--      is rolled back), and
--   2. after exporting whf_leads if it holds any leads: dropping the table
--      deletes them.
--
-- Safety:
-- • One transaction. Any error undoes the whole script.
-- • A guard first: every object it drops must carry the migration's
--   marker comment 'wehelpfinance-leads'. If one doesn't, it stops and
--   drops nothing.
-- • No CASCADE anywhere. If any other object depends on a whf_ object,
--   Postgres refuses the drop and the transaction undoes everything.
-- • It names no existing object (public.leads, agents, lead_agent_routing,
--   lead_audit_logs, sms_queue, their functions, triggers, policies,
--   grants), so none of them can change.
begin;

do $guard$
declare
  v_name text;
  v_oid  oid;
begin
  foreach v_name in array array['public.whf_leads', 'public.whf_lead_save_failures',
                                'public.whf_lead_notification_attempts', 'public.whf_lead_attention'] loop
    v_oid := to_regclass(v_name);
    if v_oid is not null and coalesce(obj_description(v_oid, 'pg_class'), '') <> 'wehelpfinance-leads' then
      raise exception 'Stopped: % is not the PR 39 object. Nothing was dropped.', v_name;
    end if;
  end loop;
  for v_oid in select p.oid from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                where n.nspname = 'public' and p.proname in ('whf_submit_lead', 'whf_record_lead_notification_attempt',
                                                              'whf_claim_lead_notifications', 'whf_lead_db_ping') loop
    if coalesce(obj_description(v_oid, 'pg_proc'), '') <> 'wehelpfinance-leads' then
      raise exception 'Stopped: function % is not the PR 39 object. Nothing was dropped.', v_oid::regprocedure;
    end if;
  end loop;
  select oid into v_oid from pg_namespace where nspname = 'whf_lead_admin';
  if v_oid is not null and coalesce(obj_description(v_oid, 'pg_namespace'), '') <> 'wehelpfinance-leads' then
    raise exception 'Stopped: schema whf_lead_admin is not the PR 39 schema. Nothing was dropped.';
  end if;
end
$guard$;

drop view if exists public.whf_lead_attention;

drop function if exists whf_lead_admin.recover_backup_lead(jsonb, text);
drop function if exists whf_lead_admin.requeue_lead_notification(uuid);
drop function if exists whf_lead_admin.requeue_failed_notifications(integer);
drop function if exists whf_lead_admin.mark_lead_handled(uuid, text);
drop function if exists whf_lead_admin.resolve_save_failure(uuid, text);
drop schema if exists whf_lead_admin;          -- RESTRICT: fails if anything else is in it

drop function if exists public.whf_submit_lead(jsonb);
drop function if exists public.whf_record_lead_notification_attempt(uuid, text, text, text, integer, text, text, boolean, text, boolean);
drop function if exists public.whf_claim_lead_notifications(text, uuid, integer, boolean, integer);
drop function if exists public.whf_lead_db_ping();

-- Tables last; their indexes and identity sequences go with them.
drop table if exists public.whf_lead_notification_attempts;
drop table if exists public.whf_lead_save_failures;
drop table if exists public.whf_leads;

commit;
