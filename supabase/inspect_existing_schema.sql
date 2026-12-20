-- READ-ONLY inspection of the objects that already exist in the WeHelpFinance
-- Supabase project (krdcrktkpjhkzmwgcwec), for the PR 39 compatibility check.
--
-- • One SELECT statement. It reads only the system catalog (table, column,
--   constraint, index, policy, grant, function and trigger definitions).
-- • It reads NO row values from any table. The only thing it computes from
--   table contents is an exact ROW COUNT per table (section 0), via
--   count(*), which returns a number and no data. Delete that block first
--   if you prefer the estimated counts the inventory already showed.
-- • It changes nothing: no CREATE, ALTER, GRANT, INSERT, UPDATE or DELETE.
--
-- How to run: Supabase → SQL Editor → New query → paste all → Run.
-- The editor shows one result table (section, object, item, detail).
-- Export it as CSV (button above the results) and send the file.

with
target_tables(tbl) as (
  values ('leads'), ('agents'), ('lead_agent_routing'), ('lead_audit_logs'), ('sms_queue')
),
t as (
  select c.oid, c.relname, c.relrowsecurity, c.relforcerowsecurity, c.relkind,
         pg_get_userbyid(c.relowner) as owner
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public'
     and c.relname in (select tbl from target_tables)
),
user_funcs as (
  select p.oid, p.proname, pg_get_function_identity_arguments(p.oid) as args
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public'
     and p.prokind in ('f', 'p')
     and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
),
-- What PR 39's public.leads expects (column, type, nullable).
pr39_cols(col, typ, req) as (
  values ('id', 'bigint', true), ('lead_id', 'uuid', true), ('created_at', 'timestamp with time zone', true),
         ('environment', 'text', true), ('form_id', 'text', true), ('category', 'text', false),
         ('lead_type', 'text', false), ('first_name', 'text', false), ('last_name', 'text', false),
         ('full_name', 'text', false), ('email', 'text', true), ('phone', 'text', false),
         ('state', 'text', false), ('debt_amount', 'text', false), ('loan_amount', 'text', false),
         ('tax_debt', 'text', false), ('credit_score', 'text', false), ('employment', 'text', false),
         ('irs_notice', 'text', false), ('in_collections', 'text', false), ('notes', 'text', false),
         ('message', 'text', false), ('tool_name', 'text', false), ('source_tool', 'text', false),
         ('lead_source', 'text', false), ('report_generated', 'boolean', false),
         ('report_printed', 'boolean', false), ('report_downloaded', 'boolean', false),
         ('page_url', 'text', false), ('page_type', 'text', false), ('landing_page', 'text', false),
         ('referrer', 'text', false), ('utm_source', 'text', false), ('utm_medium', 'text', false),
         ('utm_campaign', 'text', false), ('utm_term', 'text', false), ('utm_content', 'text', false),
         ('gclid', 'text', false), ('fbclid', 'text', false), ('consent_given', 'boolean', true),
         ('consent_version', 'text', false), ('consent_text', 'text', false),
         ('consent_at', 'timestamp with time zone', false), ('possible_duplicate', 'boolean', true),
         ('duplicate_of', 'uuid', false), ('notification_status', 'text', true),
         ('notification_subject', 'text', false), ('notification_updated_at', 'timestamp with time zone', false),
         ('notification_accepted_at', 'timestamp with time zone', false), ('notification_attempts', 'integer', true),
         ('notification_max_attempts', 'integer', true), ('notification_next_at', 'timestamp with time zone', false),
         ('notification_locked_until', 'timestamp with time zone', false), ('notification_last_code', 'text', false),
         ('recovered_from_backup', 'boolean', true), ('sales_status', 'text', true)
),
existing_leads_cols as (
  select a.attname as col, format_type(a.atttypid, a.atttypmod) as typ, a.attnotnull as req,
         pg_get_expr(ad.adbin, ad.adrelid) as def
    from pg_attribute a
    join t on t.oid = a.attrelid and t.relname = 'leads'
    left join pg_attrdef ad on ad.adrelid = a.attrelid and ad.adnum = a.attnum
   where a.attnum > 0 and not a.attisdropped
),
-- Names PR 39 intends to create.
pr39_objects(kind, name) as (
  values ('table', 'public.leads'), ('table', 'public.lead_save_failures'),
         ('table', 'public.lead_notification_attempts'), ('view', 'public.lead_attention'),
         ('schema', 'lead_admin'), ('function', 'public.submit_lead'),
         ('function', 'public.record_lead_notification_attempt'), ('function', 'public.claim_lead_notifications'),
         ('function', 'public.lead_db_ping'), ('index', 'public.leads_created_at_idx'),
         ('index', 'public.leads_email_created_idx'), ('index', 'public.leads_phone_created_idx'),
         ('index', 'public.leads_notification_idx'), ('index', 'public.lead_save_failures_open_idx'),
         ('index', 'public.lead_save_failures_lead_idx'), ('index', 'public.lead_notification_attempts_lead_idx')
)

-- 0. Server and table summary --------------------------------------
select '0 server' as section, 'postgres' as object, 'version' as item, version() as detail
union all
select '0 tables', t.relname, 'summary',
       'kind=' || t.relkind::text || '; owner=' || t.owner
       || '; exact_rows=' || (xpath('/row/c/text()',
            query_to_xml(format('select count(*) as c from public.%I', t.relname), false, true, '')))[1]::text
       || '; size=' || pg_size_pretty(pg_total_relation_size(t.oid))
  from t

-- 1. Columns: type, default, nullability, identity/generated --------
union all
select '1 columns', t.relname, lpad(a.attnum::text, 3, '0') || ' ' || a.attname,
       format_type(a.atttypid, a.atttypmod)
       || case when a.attnotnull then ' NOT NULL' else ' NULL' end
       || coalesce(' DEFAULT ' || pg_get_expr(ad.adbin, ad.adrelid), '')
       || case a.attidentity when 'a' then ' IDENTITY ALWAYS' when 'd' then ' IDENTITY BY DEFAULT' else '' end
       || case a.attgenerated when 's' then ' GENERATED' else '' end
  from t
  join pg_attribute a on a.attrelid = t.oid and a.attnum > 0 and not a.attisdropped
  left join pg_attrdef ad on ad.adrelid = a.attrelid and ad.adnum = a.attnum

-- 2a. Constraints on these tables (PK, FK, unique, check, exclusion) -
union all
select '2 constraints', t.relname,
       c.conname || ' (' || case c.contype when 'p' then 'primary key' when 'f' then 'foreign key'
                                 when 'u' then 'unique' when 'c' then 'check' when 'x' then 'exclusion'
                                 else c.contype::text end || ')',
       pg_get_constraintdef(c.oid)
  from t join pg_constraint c on c.conrelid = t.oid

-- 2b. Foreign keys in OTHER tables that point at these tables --------
union all
select '2 referenced by', t.relname, c.conname || ' on ' || c.conrelid::regclass::text, pg_get_constraintdef(c.oid)
  from t join pg_constraint c on c.confrelid = t.oid and c.contype = 'f' and c.conrelid <> t.oid

-- 2c. Indexes ---------------------------------------------------------
union all
select '2 indexes', t.relname, i.relname, pg_get_indexdef(i.oid)
  from t join pg_index x on x.indrelid = t.oid join pg_class i on i.oid = x.indexrelid

-- 3a. RLS status ------------------------------------------------------
union all
select '3 rls', t.relname, 'row level security',
       'enabled=' || t.relrowsecurity || '; forced=' || t.relforcerowsecurity
  from t

-- 3b. Policies --------------------------------------------------------
union all
select '3 policies', p.tablename, p.policyname,
       'cmd=' || p.cmd || '; ' || p.permissive || '; roles=' || array_to_string(p.roles, ',')
       || '; using=' || coalesce(p.qual, '-') || '; with_check=' || coalesce(p.with_check, '-')
  from pg_policies p
 where p.schemaname = 'public' and p.tablename in (select tbl from target_tables)

-- 4a. Table grants ----------------------------------------------------
union all
select '4 table grants', t.relname,
       case when g.grantee = 0 then 'PUBLIC' else pg_get_userbyid(g.grantee) end,
       string_agg(g.privilege_type, ', ' order by g.privilege_type)
  from t, aclexplode(coalesce(
            (select relacl from pg_class where oid = t.oid),
            acldefault('r', (select relowner from pg_class where oid = t.oid)))) g
 group by t.relname, g.grantee

-- 4b. Column-level grants (if any) ------------------------------------
union all
select '4 column grants', table_name || '.' || column_name, grantee, string_agg(privilege_type, ', ')
  from information_schema.column_privileges
 where table_schema = 'public' and table_name in (select tbl from target_tables)
   and grantee not in (select grantee from information_schema.table_privileges tp
                        where tp.table_schema = 'public' and tp.table_name = column_privileges.table_name
                          and tp.privilege_type = column_privileges.privilege_type)
 group by table_name, column_name, grantee

-- 4c. Schema grants on public ----------------------------------------
union all
select '4 schema grants', 'public',
       case when g.grantee = 0 then 'PUBLIC' else pg_get_userbyid(g.grantee) end,
       string_agg(g.privilege_type, ', ')
  from pg_namespace n, aclexplode(coalesce(n.nspacl, acldefault('n', n.nspowner))) g
 where n.nspname = 'public'
 group by g.grantee

-- 4d. Default privileges (what new objects in public get) -------------
union all
select '4 default privileges', coalesce(n.nspname, 'all schemas'),
       pg_get_userbyid(d.defaclrole) || ' creates ' ||
         case d.defaclobjtype when 'r' then 'tables' when 'S' then 'sequences' when 'f' then 'functions'
                              when 'T' then 'types' when 'n' then 'schemas' else d.defaclobjtype::text end,
       array_to_string(d.defaclacl, ', ')
  from pg_default_acl d left join pg_namespace n on n.oid = d.defaclnamespace
 where n.nspname is null or n.nspname = 'public'

-- 4e. Function grants -------------------------------------------------
union all
select '4 function grants', f.proname || '(' || f.args || ')',
       case when g.grantee = 0 then 'PUBLIC' else pg_get_userbyid(g.grantee) end,
       string_agg(g.privilege_type, ', ')
  from user_funcs f, aclexplode(coalesce(
            (select proacl from pg_proc where oid = f.oid),
            acldefault('f', (select proowner from pg_proc where oid = f.oid)))) g
 group by f.proname, f.args, g.grantee

-- 5a. Full function definitions (all user functions in public) --------
union all
select '5 functions', f.proname || '(' || f.args || ')',
       'security ' || case when p.prosecdef then 'DEFINER' else 'invoker' end
       || '; owner=' || pg_get_userbyid(p.proowner) || '; returns ' || pg_get_function_result(p.oid),
       pg_get_functiondef(p.oid)
  from user_funcs f join pg_proc p on p.oid = f.oid

-- 5b. Full trigger definitions (every user trigger on a public table) -
union all
select '5 triggers', c.relname, tg.tgname || ' (' || case tg.tgenabled when 'O' then 'enabled'
                                                                     when 'D' then 'disabled'
                                                                     when 'R' then 'replica only'
                                                                     when 'A' then 'always' end || ')',
       pg_get_triggerdef(tg.oid)
  from pg_trigger tg
  join pg_class c on c.oid = tg.tgrelid
  join pg_namespace n on n.oid = c.relnamespace
 where n.nspname = 'public' and not tg.tgisinternal

-- 6a. Views, materialized views and rules that depend on these tables -
union all
select distinct '6 dependencies', t.relname, 'used by ' ||
       case v.relkind when 'v' then 'view ' when 'm' then 'materialized view ' else 'relation ' end
       || v.oid::regclass::text, 'via rewrite rule'
  from t
  join pg_depend d on d.refobjid = t.oid and d.classid = 'pg_rewrite'::regclass
  join pg_rewrite r on r.oid = d.objid
  join pg_class v on v.oid = r.ev_class
 where v.oid <> t.oid

-- 6b. Functions anywhere (not extensions) whose body mentions these tables
union all
select '6 dependencies', tt.tbl, 'mentioned in function ' || n.nspname || '.' || p.proname
       || '(' || pg_get_function_identity_arguments(p.oid) || ')', 'body text match'
  from target_tables tt
  join pg_proc p on p.prosrc ~* ('\m' || tt.tbl || '\M')
  join pg_namespace n on n.oid = p.pronamespace
 where n.nspname not in ('pg_catalog', 'information_schema')
   and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')

-- 6c. Sequences owned by these tables' columns ------------------------
union all
select '6 dependencies', t.relname, 'owns sequence ' || s.oid::regclass::text, 'serial / identity'
  from t
  join pg_depend d on d.refobjid = t.oid and d.classid = 'pg_class'::regclass and d.deptype in ('a', 'i')
  join pg_class s on s.oid = d.objid and s.relkind = 'S'

-- 6d. Realtime / replication publications that include these tables ---
union all
select '6 dependencies', pt.tablename, 'in publication ' || pt.pubname, 'realtime or replication'
  from pg_publication_tables pt
 where pt.schemaname = 'public' and pt.tablename in (select tbl from target_tables)

-- 7a. Every object name PR 39 would create: free, or already taken ----
union all
select '7 pr39 names', o.name, o.kind,
       case when (o.kind in ('table', 'view', 'index') and to_regclass(o.name) is not null)
              or (o.kind = 'schema' and exists (select 1 from pg_namespace where nspname = o.name))
              or (o.kind = 'function' and exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                                                   where n.nspname || '.' || p.proname = o.name))
            then 'TAKEN' else 'free' end
  from pr39_objects o

-- 7b. public.leads column by column against what PR 39 expects -------
union all
select '7 leads columns', coalesce(p.col, e.col),
       case when e.col is null then 'missing in existing table'
            when p.col is null then 'only in existing table'
            when e.typ <> p.typ then 'type differs'
            when e.req <> p.req then 'nullability differs'
            else 'same' end,
       'PR 39: ' || coalesce(p.typ || case when p.req then ' NOT NULL' else '' end, '-')
       || ' | existing: ' || coalesce(e.typ || case when e.req then ' NOT NULL' else '' end
                                      || coalesce(' DEFAULT ' || e.def, ''), '-')
  from pr39_cols p full join existing_leads_cols e on e.col = p.col

order by 1, 2, 3;
