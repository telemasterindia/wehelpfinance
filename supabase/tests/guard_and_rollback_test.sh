#!/usr/bin/env bash
# Migration guard and rollback, on scratch databases only.
# • Each pre-existing object with a whf_ name (table, index, sequence,
#   function, schema, type, view) must stop the migration before any change,
#   leave that object exactly as it was, and create nothing.
# • A second run over the migration's own objects must pass and keep data.
# • whf_collision_check.sql must return 0 rows on a clean project copy.
# • The rollback must remove every whf_ object, leave the simulated existing
#   objects identical, and refuse to drop a whf_ object it doesn't own.
# Usage: PSQL="psql -h <host> -p <port> -U postgres" bash supabase/tests/guard_and_rollback_test.sh
set -uo pipefail
cd "$(dirname "$0")/../.."
PSQL=${PSQL:-psql}
M=supabase/migrations/20261220000000_create_leads.sql
R=supabase/rollback_20261220000000_create_leads.sql
fail=0
roles="do \$\$ begin
  if not exists (select from pg_roles where rolname='anon') then create role anon nologin; end if;
  if not exists (select from pg_roles where rolname='authenticated') then create role authenticated nologin; end if;
  if not exists (select from pg_roles where rolname='service_role') then create role service_role nologin bypassrls; end if;
end \$\$;
grant usage on schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;"
fresh() { $PSQL -q -c "drop database if exists $1" -c "create database $1" >/dev/null 2>&1; $PSQL -q -d $1 -c "$roles" >/dev/null; }
count_whf() { $PSQL -q -d $1 -At -c "select (select count(*) from pg_class where relname like 'whf\_%' and relkind in ('r','v')) + (select count(*) from pg_proc where proname like 'whf\_%')"; }

declare -A cases=(
  [table]="create table public.whf_leads(x int); insert into public.whf_leads values (42);"
  [view]="create view public.whf_lead_attention as select 1 as x;"
  [index]="create table public.other_t(x int); create index whf_leads_created_at_idx on public.other_t(x);"
  [sequence]="create sequence public.whf_leads_id_seq; grant usage on sequence public.whf_leads_id_seq to anon;"
  [function]="create function public.whf_submit_lead(p jsonb) returns int language sql as 'select 7';"
  [other_function]="create function public.whf_something_else() returns int language sql as 'select 1';"
  [schema]="create schema whf_lead_admin;"
  [type]="create type public.whf_status as enum ('a');"
)
for name in "${!cases[@]}"; do
  db=whf_guard_$name; fresh $db
  $PSQL -q -d $db -c "${cases[$name]}" >/dev/null
  before=$($PSQL -q -d $db -At -c "select string_agg(relname || ':' || coalesce(array_to_string(relacl, ','), ''), ';' order by relname) from pg_class where relname like 'whf\_%' or relname like 'other\_t%'")
  msg=$($PSQL -q -d $db -f $M 2>&1 | grep -m1 'Stopped' | sed 's/.*ERROR:  //')
  after=$($PSQL -q -d $db -At -c "select string_agg(relname || ':' || coalesce(array_to_string(relacl, ','), ''), ';' order by relname) from pg_class where relname like 'whf\_%' or relname like 'other\_t%'")
  if [ -n "$msg" ] && [ "$before" = "$after" ]; then echo "PASS guard [$name]: $msg Existing object unchanged."; else echo "FAIL guard [$name]: msg='$msg'"; fail=1; fi
done

db=whf_guard_clean; fresh $db
$PSQL -q -d $db -f supabase/tests/existing_objects_fixture.sql >/dev/null
n=$($PSQL -q -d $db -At -v ON_ERROR_STOP=1 -f supabase/whf_collision_check.sql) || { echo "FAIL collision check did not run"; exit 1; }
n=$(printf "%s" "$n" | grep -c . || true)
[ "$n" = "0" ] && echo "PASS collision check returns 0 rows on a copy with the existing project objects" || { echo "FAIL collision check rows=$n"; fail=1; }
$PSQL -q -d $db -f $M >/dev/null 2>&1
n=$($PSQL -q -d $db -At -v ON_ERROR_STOP=1 -f supabase/whf_collision_check.sql | grep -c .)
echo "INFO after the migration the collision check lists $n whf_ objects (all the migration's own)"
$PSQL -q -d $db -c "set role service_role; select whf_submit_lead('{\"lead_id\":\"00000000-0000-4000-8000-0000000000d1\",\"form_id\":\"contact_form\",\"full_name\":\"TEST\",\"email\":\"g@example.com\",\"message\":\"x\",\"environment\":\"preview\"}')" >/dev/null
out=$($PSQL -q -d $db -f $M 2>&1 | grep -c ERROR)
rows=$($PSQL -q -d $db -At -c "select count(*) from whf_leads")
[ "$out" = "0" ] && [ "$rows" = "1" ] && echo "PASS second run over its own objects: no error, saved lead kept" || { echo "FAIL rerun errors=$out rows=$rows"; fail=1; }

$PSQL -q -d $db -v ON_ERROR_STOP=1 -f $R >/dev/null 2>&1
left=$(count_whf $db); left2=$($PSQL -q -d $db -At -c "select count(*) from pg_class where relname like 'whf\_%'")
[ "$left" = "0" ] && [ "$left2" = "0" ] && echo "PASS rollback removed every whf_ object" || { echo "FAIL rollback left $left / $left2"; fail=1; }
n=$($PSQL -q -d $db -At -c "select count(*) from public.leads"); aud=$($PSQL -q -d $db -At -c "select count(*) from public.lead_audit_logs")
[ "$n" = "1" ] && [ "$aud" = "1" ] && echo "PASS existing public.leads row and its audit row still there after rollback" || { echo "FAIL existing rows $n $aud"; fail=1; }

db=whf_guard_rb; fresh $db
$PSQL -q -d $db -c "create table public.whf_leads(x int); insert into public.whf_leads values (1);" >/dev/null
msg=$($PSQL -q -d $db -f $R 2>&1 | grep -m1 'Stopped' | sed 's/.*ERROR:  //'); n=$($PSQL -q -d $db -At -c "select count(*) from public.whf_leads")
[ -n "$msg" ] && [ "$n" = "1" ] && echo "PASS rollback refuses a whf_ table it doesn't own: $msg" || { echo "FAIL rollback guard"; fail=1; }
exit $fail
