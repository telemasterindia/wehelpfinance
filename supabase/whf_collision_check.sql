-- READ-ONLY. Run in the Supabase SQL editor BEFORE the PR 39 migration.
-- Lists every existing object whose name starts with whf_ (tables, views,
-- indexes, sequences, functions, schemas, types). Before the first run of
-- the migration it must return NO ROWS. Any row means a name is taken:
-- don't run the migration, send the result instead.
-- (The migration's own guard does the same check and stops by itself, but
-- this shows the answer without running anything that could change data.)
select 'relation (' || c.relkind::text || ')' as kind, n.nspname || '.' || c.relname as name
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
 where c.relname like 'whf\_%'
union all
select 'function', n.nspname || '.' || p.proname
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where p.proname like 'whf\_%'
union all
select 'schema', nspname from pg_namespace where nspname like 'whf\_%'
union all
select 'type', n.nspname || '.' || t.typname
  from pg_type t join pg_namespace n on n.oid = t.typnamespace
 where t.typname like 'whf\_%' and t.typrelid = 0 and t.typelem = 0
order by 1, 2;
