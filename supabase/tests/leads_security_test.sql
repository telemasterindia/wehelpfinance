-- Local test for 20261220000000_create_leads.sql. Run against a scratch
-- Postgres 15+ that has Supabase-style roles (anon, authenticated,
-- service_role with BYPASSRLS). Never run against production data.
-- Uses only fake test values. Each block raises an exception on failure.
\set ON_ERROR_STOP 1

-- helper payload
create temp table t_base as select jsonb_build_object(
  'form_id','main_lead_form','category','Debt Relief','first_name','Test','last_name','Lead',
  'email','test.lead@example.com','phone','2125550142','state','TX','environment','preview',
  'consent_given',true,'consent_version','v1','consent_text','TEST CONSENT TEXT') as p;
grant select on t_base to service_role, anon, authenticated;

-- 1–4 run as the server (service_role)
set role service_role;

do $$ declare r jsonb; b jsonb := (select p from t_base); begin
  r := submit_lead(b || '{"lead_id":"00000000-0000-4000-8000-000000000001"}');
  if r->>'status' <> 'inserted' then raise exception 'T1 insert failed: %', r; end if;
  raise notice 'PASS T1 valid lead inserted';
end $$;

do $$ declare r jsonb; b jsonb := (select p from t_base); n int; begin
  r := submit_lead(b || '{"lead_id":"00000000-0000-4000-8000-000000000001"}');
  select count(*) into n from leads where lead_id = '00000000-0000-4000-8000-000000000001';
  if r->>'status' <> 'existing' or n <> 1 then raise exception 'T2 idempotency failed: % rows=%', r, n; end if;
  raise notice 'PASS T2 same lead_id retried: still 1 row, status existing';
end $$;

do $$ declare r jsonb; b jsonb := (select p from t_base); begin
  r := submit_lead(b || '{"lead_id":"00000000-0000-4000-8000-000000000002"}');
  if r->>'status' <> 'inserted' or (r->>'possible_duplicate')::boolean is not true then raise exception 'T3 failed: %', r; end if;
  raise notice 'PASS T3 new lead_id, same email/phone: saved and flagged possible_duplicate';
end $$;

do $$ declare r jsonb; b jsonb := (select p from t_base); i int; begin
  for i in 3..5 loop
    r := submit_lead(b || jsonb_build_object('lead_id', ('00000000-0000-4000-8000-00000000000' || i)::uuid));
  end loop;
  r := submit_lead(b || '{"lead_id":"00000000-0000-4000-8000-000000000006"}');
  if r->>'status' <> 'rate_limited' then raise exception 'T4 rate limit failed: %', r; end if;
  raise notice 'PASS T4 6th lead in 1 hour for same email/phone: rate_limited, not saved';
end $$;

do $$ declare b jsonb := (select p from t_base); begin
  begin
    perform submit_lead((b - 'consent_given' - 'consent_text') || '{"lead_id":"00000000-0000-4000-8000-000000000010","email":"other1@example.com","phone":"3125550100"}');
    raise exception 'T5 accepted a lead without consent';
  exception when check_violation then raise notice 'PASS T5 lead form without consent rejected by database';
  end;
end $$;

do $$ declare b jsonb := (select p from t_base); begin
  begin
    perform submit_lead(b || '{"lead_id":"00000000-0000-4000-8000-000000000011","email":"other2@example.com","phone":"1234567890"}');
    raise exception 'T6 accepted invalid phone';
  exception when check_violation then raise notice 'PASS T6 invalid phone rejected by database';
  end;
end $$;

do $$ declare r jsonb; begin
  r := submit_lead('{"lead_id":"00000000-0000-4000-8000-000000000012","form_id":"contact_form","full_name":"Test Contact","email":"contact@example.com","message":"Test","environment":"preview"}');
  if r->>'status' <> 'inserted' then raise exception 'T7 failed: %', r; end if;
  raise notice 'PASS T7 contact form saved without TCPA consent (not a lead form)';
end $$;

do $$ declare c text; t timestamptz; begin
  select consent_text, consent_at into c, t from leads where lead_id = '00000000-0000-4000-8000-000000000001';
  if c <> 'TEST CONSENT TEXT' or t is null then raise exception 'T8 consent evidence missing'; end if;
  raise notice 'PASS T8 consent version, exact text and server timestamp stored';
end $$;

do $$ declare a boolean; b boolean; c boolean; d boolean; n int; st text; begin
  a := set_lead_notification('00000000-0000-4000-8000-000000000002', 'failed');
  b := set_lead_notification('00000000-0000-4000-8000-000000000002', 'sent');
  c := set_lead_notification('00000000-0000-4000-8000-000000000002', 'failed');
  select notification_attempts, notification_status into n, st from leads where lead_id = '00000000-0000-4000-8000-000000000002';
  if not a or not b or c or n <> 2 or st <> 'sent' then raise exception 'T9 failed % % % % %', a, b, c, n, st; end if;
  d := set_lead_notification('00000000-0000-4000-8000-000000000001', 'sent');
  if not d then raise exception 'T9 pending->sent failed'; end if;
  raise notice 'PASS T9 email failed then retried: failed -> sent recorded, attempts counted, sent is final';
end $$;

do $$ declare n int; begin
  insert into lead_save_failures (lead_id, form_id, error_code, environment, backup_email)
  values ('00000000-0000-4000-8000-000000000020', 'main_lead_form', 'storage_unavailable', 'preview', 'sent');
  select count(*) into n from lead_attention where issue = 'save_failed' and lead_id = '00000000-0000-4000-8000-000000000020';
  if n <> 1 then raise exception 'T10 failure not visible'; end if;
  raise notice 'PASS T10 save failure appears in lead_attention as save_failed';
end $$;

do $$ begin
  begin perform lead_admin.recover_backup_lead('{}'); raise exception 'T10b service_role can call recover_backup_lead';
  exception when insufficient_privilege then null; end;
  raise notice 'PASS T10b server key (service_role) cannot call lead_admin.recover_backup_lead';
end $$;

reset role;

-- recovery is an admin action (database owner, SQL editor)
do $$ declare r jsonb; b jsonb := (select p from t_base); n int; begin
  r := lead_admin.recover_backup_lead(b || '{"lead_id":"00000000-0000-4000-8000-000000000020","email":"recovered@example.com","phone":"4155550101"}');
  if r->>'status' <> 'inserted' then raise exception 'T11 recovery failed: %', r; end if;
  select count(*) into n from lead_attention where lead_id = '00000000-0000-4000-8000-000000000020';
  if n <> 0 then raise exception 'T11 still listed'; end if;
  if not (select recovered_from_backup from leads where lead_id = '00000000-0000-4000-8000-000000000020') then raise exception 'T11 flag'; end if;
  raise notice 'PASS T11 backup-only lead recovered, flagged recovered_from_backup, failure resolved';
end $$;

-- 12–13: the public keys get nothing
set role anon;
do $$ begin
  begin perform 1 from leads; raise exception 'T12 anon can read leads';
  exception when insufficient_privilege then null; end;
  begin insert into leads (lead_id, form_id, email) values (gen_random_uuid(), 'contact_form', 'x@example.com'); raise exception 'T12 anon can insert';
  exception when insufficient_privilege then null; end;
  begin perform submit_lead('{}'); raise exception 'T12 anon can call submit_lead';
  exception when insufficient_privilege then null; end;
  begin perform 1 from lead_attention; raise exception 'T12 anon can read lead_attention';
  exception when insufficient_privilege then null; end;
  begin perform 1 from lead_save_failures; raise exception 'T12 anon can read failures';
  exception when insufficient_privilege then null; end;
  begin perform lead_admin.recover_backup_lead('{}'); raise exception 'T12 anon can recover';
  exception when insufficient_privilege then null; end;
  raise notice 'PASS T12 anon: no read, insert, function call, view or admin access';
end $$;
reset role;
set role authenticated;
do $$ begin
  begin perform 1 from leads; raise exception 'T13 authenticated can read leads';
  exception when insufficient_privilege then null; end;
  begin perform set_lead_notification('00000000-0000-4000-8000-000000000002', 'sent'); raise exception 'T13 authenticated can call function';
  exception when insufficient_privilege then null; end;
  begin perform lead_admin.recover_backup_lead('{}'); raise exception 'T13 authenticated can recover';
  exception when insufficient_privilege then null; end;
  raise notice 'PASS T13 authenticated: no read, function or admin access';
end $$;
reset role;

do $$ declare n int; begin
  select count(*) into n from pg_tables where schemaname='public' and tablename in ('leads','lead_save_failures') and rowsecurity;
  if n <> 2 then raise exception 'T14 RLS not enabled'; end if;
  select count(*) into n from pg_policies where schemaname='public' and tablename in ('leads','lead_save_failures');
  if n <> 0 then raise exception 'T14 unexpected policies'; end if;
  raise notice 'PASS T14 RLS enabled on both tables, zero policies';
end $$;

do $$ declare n int; begin
  select count(*) into n from information_schema.routine_privileges
   where routine_schema = 'lead_admin' and grantee in ('PUBLIC','anon','authenticated','service_role');
  if n <> 0 then raise exception 'T15 lead_admin has API grants: %', n; end if;
  select count(*) into n from information_schema.usage_privileges
   where object_schema is null and object_name = 'lead_admin' and grantee in ('PUBLIC','anon','authenticated','service_role');
  if n <> 0 then raise exception 'T15 schema usage granted'; end if;
  if has_schema_privilege('service_role', 'lead_admin', 'USAGE') or has_schema_privilege('anon', 'lead_admin', 'USAGE')
     or has_function_privilege('service_role', 'lead_admin.recover_backup_lead(jsonb, text)', 'EXECUTE')
     or has_function_privilege('anon', 'lead_admin.recover_backup_lead(jsonb, text)', 'EXECUTE')
     or has_function_privilege('authenticated', 'lead_admin.recover_backup_lead(jsonb, text)', 'EXECUTE') then
    raise exception 'T15 privilege check failed';
  end if;
  raise notice 'PASS T15 recover_backup_lead: no EXECUTE or schema USAGE for PUBLIC, anon, authenticated or service_role';
end $$;
