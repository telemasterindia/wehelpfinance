-- WeHelpFinance: READ-ONLY inventory before the PR 39 migration.
-- It only reads catalog tables and counts rows. It changes nothing and
-- returns no customer data (names, emails, phones are never selected).
with
user_schemas as (
  select nspname from pg_namespace
  where nspname not in ('pg_catalog','information_schema','pg_toast')
    and nspname not like 'pg_temp%' and nspname not like 'pg_toast_temp%'
    and nspname not in ('auth','storage','realtime','supabase_functions','supabase_migrations',
                        'extensions','graphql','graphql_public','pgbouncer','pgsodium','pgsodium_masks',
                        'vault','net','cron','_realtime','_analytics','pg_net','tiger','topology')
)
select 'postgres version' as item, null as schema, split_part(version(), ' on ', 1) as detail
union all
select 'schema', nspname, null from user_schemas
union all
select 'table', table_schema, table_name || ' (' || coalesce((select n_live_tup::text from pg_stat_user_tables s where s.schemaname = t.table_schema and s.relname = t.table_name), '?') || ' rows approx.)'
  from information_schema.tables t
 where table_schema in (select nspname from user_schemas) and table_type = 'BASE TABLE'
union all
select 'view', table_schema, table_name from information_schema.views where table_schema in (select nspname from user_schemas)
union all
select 'function', n.nspname, p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')'
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname in (select nspname from user_schemas)
   and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
union all
select 'trigger', event_object_schema, trigger_name || ' on ' || event_object_table
  from information_schema.triggers where event_object_schema in (select nspname from user_schemas)
union all
select 'storage bucket', 'storage', name || ' (' || (select count(*) from storage.objects o where o.bucket_id = b.id) || ' files)'
  from storage.buckets b
union all
select 'auth users', 'auth', count(*)::text from auth.users
union all
select 'extension', null, extname || ' ' || extversion from pg_extension
union all
select 'NAME CONFLICT', null, x
  from unnest(array['public.leads','public.lead_save_failures','public.lead_attention','lead_admin',
                    'public.lead_notification_attempts','public.submit_lead','public.set_lead_notification',
                    'public.record_lead_notification_attempt','public.claim_lead_notifications',
                    'public.lead_db_ping','public.recover_backup_lead']) x
 where to_regclass(x) is not null
    or exists (select 1 from pg_namespace where nspname = x)
    or exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
               where n.nspname || '.' || p.proname = x)
order by 1, 2, 3;
