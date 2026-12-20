-- SIMULATED stand-in for the objects that already exist in the WeHelpFinance
-- Supabase project (public.leads, agents, lead_agent_routing,
-- lead_audit_logs, sms_queue, log_lead_change(), update_updated_at_column()
-- and their triggers, policies and grants). Their exact definitions come
-- from supabase/inspect_existing_schema.sql; this fixture is a realistic
-- guess used only to prove the PR 39 migration leaves such objects alone.
-- Scratch database only. Fake rows only.
create extension if not exists pgcrypto;
create table public.agents(id uuid primary key default gen_random_uuid(), name text not null, email text unique,
  active boolean default true, created_at timestamptz default now(), updated_at timestamptz default now());
create table public.leads(id uuid primary key default gen_random_uuid(), first_name text, last_name text,
  email text not null, phone text, state text, debt_amount text,
  status text default 'new' check (status in ('new', 'contacted')),
  assigned_agent_id uuid references public.agents(id), source text,
  created_at timestamptz not null default now(), updated_at timestamptz default now());
create table public.lead_agent_routing(id bigserial primary key,
  lead_id uuid not null references public.leads(id) on delete cascade, agent_id uuid references public.agents(id),
  routed_at timestamptz default now());
create table public.lead_audit_logs(id bigserial primary key, lead_id uuid references public.leads(id), action text,
  old_data jsonb, new_data jsonb, changed_by uuid, created_at timestamptz default now());
create table public.sms_queue(id bigserial primary key, lead_id uuid references public.leads(id), body text,
  status text default 'pending', created_at timestamptz default now());
create function public.update_updated_at_column() returns trigger language plpgsql as
  $$ begin new.updated_at = now(); return new; end $$;
create function public.log_lead_change() returns trigger language plpgsql security definer as
  $$ begin insert into public.lead_audit_logs(lead_id, action, old_data, new_data)
     values (coalesce(new.id, old.id), tg_op, to_jsonb(old), to_jsonb(new)); return coalesce(new, old); end $$;
create trigger leads_updated_at before update on public.leads for each row execute function public.update_updated_at_column();
create trigger agents_updated_at before update on public.agents for each row execute function public.update_updated_at_column();
create trigger leads_audit after insert or update or delete on public.leads for each row execute function public.log_lead_change();
alter table public.leads enable row level security;
alter table public.agents enable row level security;
create policy "anyone can insert leads" on public.leads for insert to anon with check (true);
create policy "agents read leads" on public.leads for select to authenticated using (true);
insert into public.agents(name, email) values ('TEST Agent', 'agent@example.com');
insert into public.leads(first_name, email) values ('TEST', 'existing@example.com');
