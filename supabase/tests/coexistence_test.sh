#!/usr/bin/env bash
# Proves the PR 39 migration leaves the project's existing objects untouched.
# 1. Scratch DB with Supabase-style roles and the simulated existing objects.
# 2. Snapshot their full definitions (inspect_existing_schema.sql sections
#    0-6) and their rows.
# 3. Run the PR 39 migration, save test leads through whf_submit_lead.
# 4. Snapshot again: must be byte-for-byte identical.
# Usage: PSQL="psql -h <host> -p <port> -U postgres" bash supabase/tests/coexistence_test.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
PSQL=${PSQL:-psql}
DB=whf_coexist_test
$PSQL -q -c "drop database if exists $DB" -c "create database $DB" >/dev/null
q() { $PSQL -q -d $DB -v ON_ERROR_STOP=1 "$@"; }
q -c "do \$\$ begin
  if not exists (select from pg_roles where rolname='anon') then create role anon nologin; end if;
  if not exists (select from pg_roles where rolname='authenticated') then create role authenticated nologin; end if;
  if not exists (select from pg_roles where rolname='service_role') then create role service_role nologin bypassrls; end if;
end \$\$;
grant usage on schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;" >/dev/null
q -f supabase/tests/existing_objects_fixture.sql >/dev/null
snap() {
  # Drop section 7 and PR 39's own whf_ functions (new objects, expected),
  # keep everything about the pre-existing objects.
  q -At -F ' | ' -f supabase/inspect_existing_schema.sql | sed 's/; size=[^|]*//' \
    | awk '/^[0-9] [a-z]/ { skip = ($0 ~ /^7 / || $0 ~ /^[45] function[s]? (grants )?\| whf_/) } !skip'
  q -At -c "select 'rows', to_jsonb(l) - 'created_at' - 'updated_at' - 'id' from public.leads l order by 2"
  q -At -c "select 'audit rows', count(*) from public.lead_audit_logs"
}
snap > /tmp/whf_before.txt
q -f supabase/migrations/20261220000000_create_leads.sql >/dev/null
q -c "set role service_role; select whf_submit_lead('{\"lead_id\":\"00000000-0000-4000-8000-0000000000c1\",\"form_id\":\"main_lead_form\",\"first_name\":\"TEST\",\"last_name\":\"Lead\",\"email\":\"coexist@example.com\",\"phone\":\"2125550199\",\"state\":\"TX\",\"environment\":\"preview\",\"consent_given\":true,\"consent_version\":\"v1\",\"consent_text\":\"TEST\"}');" >/dev/null
snap > /tmp/whf_after.txt
if diff -u /tmp/whf_before.txt /tmp/whf_after.txt; then
  echo "PASS existing tables, columns, constraints, indexes, RLS, policies, grants, functions, triggers and rows unchanged ($(wc -l < /tmp/whf_before.txt) catalog lines compared)"
else
  echo "FAIL existing objects changed"; exit 1
fi
n=$(q -At -c "select count(*) from public.whf_leads")
[ "$n" = "1" ] && echo "PASS website lead saved in whf_leads only; public.leads and its audit trigger untouched" || { echo "FAIL whf_leads=$n"; exit 1; }
