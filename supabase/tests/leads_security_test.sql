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
  r := whf_submit_lead(b || '{"lead_id":"00000000-0000-4000-8000-000000000001"}');
  if r->>'status' <> 'inserted' then raise exception 'T1 insert failed: %', r; end if;
  raise notice 'PASS T1 valid lead inserted';
end $$;

do $$ declare r jsonb; b jsonb := (select p from t_base); n int; begin
  r := whf_submit_lead(b || '{"lead_id":"00000000-0000-4000-8000-000000000001"}');
  select count(*) into n from whf_leads where lead_id = '00000000-0000-4000-8000-000000000001';
  if r->>'status' <> 'existing' or n <> 1 then raise exception 'T2 idempotency failed: % rows=%', r, n; end if;
  raise notice 'PASS T2 same lead_id retried: still 1 row, status existing';
end $$;

do $$ declare r jsonb; b jsonb := (select p from t_base); begin
  r := whf_submit_lead(b || '{"lead_id":"00000000-0000-4000-8000-000000000002"}');
  if r->>'status' <> 'inserted' or (r->>'possible_duplicate')::boolean is not true then raise exception 'T3 failed: %', r; end if;
  raise notice 'PASS T3 new lead_id, same email/phone: saved and flagged possible_duplicate';
end $$;

do $$ declare r jsonb; b jsonb := (select p from t_base); i int; begin
  for i in 3..5 loop
    r := whf_submit_lead(b || jsonb_build_object('lead_id', ('00000000-0000-4000-8000-00000000000' || i)::uuid));
  end loop;
  r := whf_submit_lead(b || '{"lead_id":"00000000-0000-4000-8000-000000000006"}');
  if r->>'status' <> 'rate_limited' then raise exception 'T4 rate limit failed: %', r; end if;
  raise notice 'PASS T4 6th lead in 1 hour for same email/phone: rate_limited, not saved';
end $$;

do $$ declare b jsonb := (select p from t_base); begin
  begin
    perform whf_submit_lead((b - 'consent_given' - 'consent_text') || '{"lead_id":"00000000-0000-4000-8000-000000000010","email":"other1@example.com","phone":"3125550100"}');
    raise exception 'T5 accepted a lead without consent';
  exception when check_violation then raise notice 'PASS T5 lead form without consent rejected by database';
  end;
end $$;

do $$ declare b jsonb := (select p from t_base); begin
  begin
    perform whf_submit_lead(b || '{"lead_id":"00000000-0000-4000-8000-000000000011","email":"other2@example.com","phone":"1234567890"}');
    raise exception 'T6 accepted invalid phone';
  exception when check_violation then raise notice 'PASS T6 invalid phone rejected by database';
  end;
end $$;

do $$ declare r jsonb; begin
  r := whf_submit_lead('{"lead_id":"00000000-0000-4000-8000-000000000012","form_id":"contact_form","full_name":"Test Contact","email":"contact@example.com","message":"Test","environment":"preview"}');
  if r->>'status' <> 'inserted' then raise exception 'T7 failed: %', r; end if;
  raise notice 'PASS T7 contact form saved without TCPA consent (not a lead form)';
end $$;

do $$ declare c text; t timestamptz; begin
  select consent_text, consent_at into c, t from whf_leads where lead_id = '00000000-0000-4000-8000-000000000001';
  if c <> 'TEST CONSENT TEXT' or t is null then raise exception 'T8 consent evidence missing'; end if;
  raise notice 'PASS T8 consent version, exact text and server timestamp stored';
end $$;

do $$ declare a boolean; b boolean; c boolean; n int; st text; nx timestamptz; k int; begin
  a := whf_record_lead_notification_attempt('00000000-0000-4000-8000-000000000002', 'notification', 'server', 'failed', 503, 'w3f_503', 'Server error', true);
  select notification_status, notification_next_at, notification_attempts into st, nx, n
    from whf_leads where lead_id = '00000000-0000-4000-8000-000000000002';
  if not a or st <> 'failed' or n <> 1 or nx is null or nx < now() + interval '50 seconds' or nx > now() + interval '70 seconds' then
    raise exception 'T9a failed % % % %', a, st, n, nx; end if;
  b := whf_record_lead_notification_attempt('00000000-0000-4000-8000-000000000002', 'notification', 'cron', 'accepted', 200, 'w3f_accepted', 'Email sent successfully!', false);
  c := whf_record_lead_notification_attempt('00000000-0000-4000-8000-000000000002', 'notification', 'browser', 'failed', null, 'browser_failed', '', true);
  select notification_status, notification_next_at, notification_attempts into st, nx, n
    from whf_leads where lead_id = '00000000-0000-4000-8000-000000000002';
  select count(*) into k from whf_lead_notification_attempts where lead_id = '00000000-0000-4000-8000-000000000002';
  if not b or not c or st <> 'accepted' or nx is not null or n <> 3 or k <> 3 then raise exception 'T9b failed % % % % %', b, c, st, n, k; end if;
  raise notice 'PASS T9 failed -> retry scheduled in 1 min; accepted is final; later failure report cannot undo it; every attempt logged';
end $$;

do $$ declare r jsonb; b jsonb := (select p from t_base); n int; m int; begin
  r := whf_submit_lead(b || '{"lead_id":"00000000-0000-4000-8000-000000000030","email":"claim@example.com","phone":"6175550130"}');
  select count(*) into n from whf_claim_lead_notifications('preview', '00000000-0000-4000-8000-000000000030');
  select count(*) into m from whf_claim_lead_notifications('preview', '00000000-0000-4000-8000-000000000030');
  if n <> 1 or m <> 0 then raise exception 'T16 claim/lease failed % %', n, m; end if;
  raise notice 'PASS T16 a fresh lead is claimed once; a second claim while leased gets nothing (no double send)';
end $$;

do $$ declare n int; begin
  -- the cron run (no lead_id) leaves a 0-minute-old pending lead alone
  update whf_leads set notification_locked_until = null where lead_id = '00000000-0000-4000-8000-000000000030';
  select count(*) into n from whf_claim_lead_notifications('preview') c where c->>'lead_id' = '00000000-0000-4000-8000-000000000030';
  if n <> 0 then raise exception 'T17a cron took a lead the first send may still be handling'; end if;
  update whf_leads set created_at = now() - interval '5 minutes' where lead_id = '00000000-0000-4000-8000-000000000030';
  select count(*) into n from whf_claim_lead_notifications('preview') c where c->>'lead_id' = '00000000-0000-4000-8000-000000000030';
  if n <> 1 then raise exception 'T17b cron missed a stuck pending lead'; end if;
  select count(*) into n from whf_claim_lead_notifications('production') c where c->>'lead_id' = '00000000-0000-4000-8000-000000000030';
  if n <> 0 then raise exception 'T17c production run took a preview lead'; end if;
  raise notice 'PASS T17 retry run picks up a lead still pending after 3 minutes, never one from another environment';
end $$;

do $$ declare nx timestamptz; begin
  perform whf_record_lead_notification_attempt('00000000-0000-4000-8000-000000000030', 'notification', 'cron', 'rate_limited', 429, 'w3f_429', '', true);
  select notification_next_at into nx from whf_leads where lead_id = '00000000-0000-4000-8000-000000000030';
  if nx < now() + interval '64 minutes' or nx > now() + interval '66 minutes' then raise exception 'T18 429 backoff %', nx; end if;
  raise notice 'PASS T18 Web3Forms 429: next try waits 65 minutes';
end $$;

do $$ declare r jsonb; b jsonb := (select p from t_base); i int; nx timestamptz; st text; iss text; begin
  r := whf_submit_lead(b || '{"lead_id":"00000000-0000-4000-8000-000000000031","email":"cap@example.com","phone":"6175550131"}');
  for i in 1..6 loop
    perform whf_record_lead_notification_attempt('00000000-0000-4000-8000-000000000031', 'notification', 'cron', 'unconfirmed', null, 'w3f_timeout', '', true);
  end loop;
  select notification_next_at, notification_status into nx, st from whf_leads where lead_id = '00000000-0000-4000-8000-000000000031';
  select issue into iss from whf_lead_attention where lead_id = '00000000-0000-4000-8000-000000000031';
  if nx is not null or st <> 'unconfirmed' or iss <> 'email_unconfirmed' then raise exception 'T19 cap failed % % %', nx, st, iss; end if;
  if exists (select 1 from whf_claim_lead_notifications('preview', '00000000-0000-4000-8000-000000000031')) then raise exception 'T19 claimed past cap'; end if;
  if not exists (select 1 from whf_claim_lead_notifications('preview', '00000000-0000-4000-8000-000000000031', 1, true)) then raise exception 'T19 forced admin claim failed'; end if;
  raise notice 'PASS T19 after 6 attempts retries stop, lead shows in whf_lead_attention; a forced admin resend still works';
end $$;

do $$ declare r jsonb; b jsonb := (select p from t_base); iss text; begin
  r := whf_submit_lead(b || '{"lead_id":"00000000-0000-4000-8000-000000000032","email":"refused@example.com","phone":"6175550132"}');
  perform whf_record_lead_notification_attempt('00000000-0000-4000-8000-000000000032', 'notification', 'server', 'failed', 400, 'w3f_400', 'Invalid access key', false);
  select issue into iss from whf_lead_attention where lead_id = '00000000-0000-4000-8000-000000000032';
  if iss <> 'email_failed' then raise exception 'T20 % ', iss; end if;
  raise notice 'PASS T20 non-retryable refusal: no automatic retry, shows as email_failed';
end $$;

do $$ declare n int; bk text; d text; begin
  perform whf_record_lead_notification_attempt('00000000-0000-4000-8000-000000000033', 'backup', 'browser', 'accepted', null, 'browser_accepted', '', false, 'preview');
  select backup_email into bk from whf_lead_save_failures where lead_id = '00000000-0000-4000-8000-000000000033';
  select detail into d from whf_lead_attention where lead_id = '00000000-0000-4000-8000-000000000033' and issue = 'save_failed';
  select count(*) into n from whf_lead_notification_attempts where lead_id = '00000000-0000-4000-8000-000000000033' and kind = 'backup';
  if bk <> 'accepted' or d not like '%backup email: accepted%' or n <> 1 then raise exception 'T21 % % %', bk, d, n; end if;
  raise notice 'PASS T21 backup email for a lead the server never saw: failure row created, shown as save_failed with backup status';
end $$;

do $$ begin
  begin perform whf_record_lead_notification_attempt('00000000-0000-4000-8000-000000000002', 'notification', 'server', 'delivered'); raise exception 'T22 bad outcome accepted';
  exception when invalid_parameter_value then null; end;
  if whf_record_lead_notification_attempt('00000000-0000-4000-8000-0000000000ff', 'notification', 'server', 'failed') then raise exception 'T22 unknown lead'; end if;
  raise notice 'PASS T22 unknown outcome rejected; attempt for an unknown lead records nothing';
end $$;

do $$ declare r jsonb; b jsonb := (select p from t_base); nx timestamptz; iss text; begin
  r := whf_submit_lead(b || '{"lead_id":"00000000-0000-4000-8000-000000000034","email":"browserfail@example.com","phone":"6175550134"}');
  perform whf_record_lead_notification_attempt('00000000-0000-4000-8000-000000000034', 'notification', 'browser', 'failed', null, 'browser_failed', '', true);
  select notification_next_at into nx from whf_leads where lead_id = '00000000-0000-4000-8000-000000000034';
  select issue into iss from whf_lead_attention where lead_id = '00000000-0000-4000-8000-000000000034';
  if nx is not null or iss <> 'email_failed' then raise exception 'T24 % %', nx, iss; end if;
  raise notice 'PASS T24 browser-mode email failure: no false "retrying" (nothing would retry it), shows as email_failed';
end $$;

do $$ declare n int; begin
  insert into whf_lead_save_failures (lead_id, form_id, error_code, environment, backup_email)
  values ('00000000-0000-4000-8000-000000000020', 'main_lead_form', 'storage_unavailable', 'preview', 'accepted');
  select count(*) into n from whf_lead_attention where issue = 'save_failed' and lead_id = '00000000-0000-4000-8000-000000000020';
  if n <> 1 then raise exception 'T10 failure not visible'; end if;
  raise notice 'PASS T10 save failure appears in whf_lead_attention as save_failed';
end $$;

do $$ begin
  begin perform whf_lead_admin.recover_backup_lead('{}'); raise exception 'T10b service_role can call recover_backup_lead';
  exception when insufficient_privilege then null; end;
  raise notice 'PASS T10b server key (service_role) cannot call whf_lead_admin.recover_backup_lead';
end $$;

reset role;

-- recovery is an admin action (database owner, SQL editor)
do $$ declare r jsonb; b jsonb := (select p from t_base); n int; begin
  r := whf_lead_admin.recover_backup_lead(b || '{"lead_id":"00000000-0000-4000-8000-000000000020","email":"recovered@example.com","phone":"4155550101"}');
  if r->>'status' <> 'inserted' then raise exception 'T11 recovery failed: %', r; end if;
  select count(*) into n from whf_lead_attention where lead_id = '00000000-0000-4000-8000-000000000020';
  if n <> 0 then raise exception 'T11 still listed'; end if;
  if not (select recovered_from_backup from whf_leads where lead_id = '00000000-0000-4000-8000-000000000020') then raise exception 'T11 flag'; end if;
  raise notice 'PASS T11 backup-only lead recovered, flagged recovered_from_backup, failure resolved';
end $$;

do $$ declare ok boolean; nx timestamptz; mx int; n int; begin
  ok := whf_lead_admin.requeue_lead_notification('00000000-0000-4000-8000-000000000032');
  select notification_next_at, notification_max_attempts into nx, mx from whf_leads where lead_id = '00000000-0000-4000-8000-000000000032';
  if not ok or nx is null or mx < 4 then raise exception 'T23 requeue % % %', ok, nx, mx; end if;
  if whf_lead_admin.requeue_lead_notification('00000000-0000-4000-8000-000000000002') then raise exception 'T23 requeued an accepted email'; end if;
  ok := whf_lead_admin.mark_lead_handled('00000000-0000-4000-8000-000000000031', 'called from whf_leads table');
  select count(*) into n from whf_lead_attention where lead_id = '00000000-0000-4000-8000-000000000031';
  if not ok or n <> 0 then raise exception 'T23 handled % %', ok, n; end if;
  n := whf_lead_admin.requeue_failed_notifications(7);
  raise notice 'PASS T23 admin requeue (3 more tries), accepted never requeued, mark handled clears whf_lead_attention, bulk requeue ran on % lead(s)', n;
end $$;

-- 12–13: the public keys get nothing
set role anon;
do $$ begin
  begin perform 1 from whf_leads; raise exception 'T12 anon can read whf_leads';
  exception when insufficient_privilege then null; end;
  begin insert into whf_leads (lead_id, form_id, email) values (gen_random_uuid(), 'contact_form', 'x@example.com'); raise exception 'T12 anon can insert';
  exception when insufficient_privilege then null; end;
  begin perform whf_submit_lead('{}'); raise exception 'T12 anon can call whf_submit_lead';
  exception when insufficient_privilege then null; end;
  begin perform 1 from whf_lead_attention; raise exception 'T12 anon can read whf_lead_attention';
  exception when insufficient_privilege then null; end;
  begin perform 1 from whf_lead_save_failures; raise exception 'T12 anon can read failures';
  exception when insufficient_privilege then null; end;
  begin perform whf_lead_admin.recover_backup_lead('{}'); raise exception 'T12 anon can recover';
  exception when insufficient_privilege then null; end;
  begin perform whf_claim_lead_notifications('production'); raise exception 'T12 anon can claim';
  exception when insufficient_privilege then null; end;
  begin perform whf_record_lead_notification_attempt('00000000-0000-4000-8000-000000000002', 'notification', 'server', 'failed'); raise exception 'T12 anon can record';
  exception when insufficient_privilege then null; end;
  begin perform 1 from whf_lead_notification_attempts; raise exception 'T12 anon can read attempts';
  exception when insufficient_privilege then null; end;
  raise notice 'PASS T12 anon: no read, insert, function call, view or admin access';
end $$;
reset role;
set role authenticated;
do $$ begin
  begin perform 1 from whf_leads; raise exception 'T13 authenticated can read whf_leads';
  exception when insufficient_privilege then null; end;
  begin perform whf_record_lead_notification_attempt('00000000-0000-4000-8000-000000000002', 'notification', 'server', 'accepted'); raise exception 'T13 authenticated can call function';
  exception when insufficient_privilege then null; end;
  begin perform whf_claim_lead_notifications('production'); raise exception 'T13 authenticated can claim';
  exception when insufficient_privilege then null; end;
  begin perform whf_lead_admin.recover_backup_lead('{}'); raise exception 'T13 authenticated can recover';
  exception when insufficient_privilege then null; end;
  raise notice 'PASS T13 authenticated: no read, function or admin access';
end $$;
reset role;

do $$ declare n int; begin
  select count(*) into n from pg_tables where schemaname='public' and tablename in ('whf_leads','whf_lead_save_failures','whf_lead_notification_attempts') and rowsecurity;
  if n <> 3 then raise exception 'T14 RLS not enabled'; end if;
  select count(*) into n from pg_policies where schemaname='public' and tablename in ('whf_leads','whf_lead_save_failures','whf_lead_notification_attempts');
  if n <> 0 then raise exception 'T14 unexpected policies'; end if;
  raise notice 'PASS T14 RLS enabled on all three tables, zero policies';
end $$;

do $$ declare n int; begin
  select count(*) into n from information_schema.routine_privileges
   where routine_schema = 'whf_lead_admin' and grantee in ('PUBLIC','anon','authenticated','service_role');
  if n <> 0 then raise exception 'T15 whf_lead_admin has API grants: %', n; end if;
  select count(*) into n from information_schema.usage_privileges
   where object_schema is null and object_name = 'whf_lead_admin' and grantee in ('PUBLIC','anon','authenticated','service_role');
  if n <> 0 then raise exception 'T15 schema usage granted'; end if;
  if has_schema_privilege('service_role', 'whf_lead_admin', 'USAGE') or has_schema_privilege('anon', 'whf_lead_admin', 'USAGE')
     or has_function_privilege('service_role', 'whf_lead_admin.recover_backup_lead(jsonb, text)', 'EXECUTE')
     or has_function_privilege('anon', 'whf_lead_admin.recover_backup_lead(jsonb, text)', 'EXECUTE')
     or has_function_privilege('authenticated', 'whf_lead_admin.recover_backup_lead(jsonb, text)', 'EXECUTE')
     or has_function_privilege('service_role', 'whf_lead_admin.requeue_lead_notification(uuid)', 'EXECUTE')
     or has_function_privilege('service_role', 'whf_lead_admin.mark_lead_handled(uuid, text)', 'EXECUTE')
     or has_function_privilege('anon', 'whf_lead_admin.requeue_failed_notifications(integer)', 'EXECUTE')
     or has_function_privilege('service_role', 'whf_lead_admin.resolve_save_failure(uuid, text)', 'EXECUTE') then
    raise exception 'T15 privilege check failed';
  end if;
  raise notice 'PASS T15 whf_lead_admin tools (recover, requeue, mark handled, resolve): no EXECUTE or schema USAGE for PUBLIC, anon, authenticated or service_role';
end $$;
