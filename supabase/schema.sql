-- ============================================================================
-- Tribetek ERP - Supabase (PostgreSQL) Schema
-- Run this script in the Supabase Dashboard -> SQL Editor
-- ============================================================================

-- Enable UUID generation helper extension
create extension if not exists "pgcrypto";

-- Automatic updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================================
-- 1. COMPANY PROFILES
-- ============================================================================
create table if not exists public.company_profiles (
  id uuid primary key default gen_random_uuid(),
  company_name text not null default 'Your Company Name',
  address text,
  email text,
  phone text,
  website text,
  tax_number text,
  last_invoice_number text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_company_profiles_updated_at on public.company_profiles;
create trigger trg_company_profiles_updated_at
before update on public.company_profiles
for each row execute function public.set_updated_at();

-- ============================================================================
-- 2. EMPLOYEES
-- ============================================================================
create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  role text not null,
  status text not null default 'active' check (status in ('active', 'inactive')),
  password text,
  reset_password_token text,
  reset_password_expires timestamptz,
  permissions text[] not null default array[
    'dashboard',
    'leads',
    'clients',
    'proposals',
    'invoices',
    'accounts',
    'employees',
    'projects'
  ]::text[],
  created_at timestamptz not null default now()
);

create index if not exists idx_employees_email on public.employees (lower(email));
create index if not exists idx_employees_reset_token on public.employees (reset_password_token)
  where reset_password_token is not null;

-- ============================================================================
-- 3. LEADS
-- ============================================================================
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company text not null,
  email text not null,
  phone text not null,
  status text not null default 'prospect' check (
    status in (
      'prospect',
      'lead',
      'qualified_lead',
      'proposal_preparation',
      'proposal_sent',
      'sale_win',
      'sale_lose'
    )
  ),
  notes text not null default '',
  criteria jsonb not null default '{}'::jsonb,
  followups jsonb not null default '[]'::jsonb,
  links jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_leads_status on public.leads (status);
create index if not exists idx_leads_created_at on public.leads (created_at desc);

-- ============================================================================
-- 4. CLIENTS
-- ============================================================================
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  contact_name text not null,
  email text not null,
  phone text not null,
  lead_id uuid references public.leads(id) on delete set null,
  address text not null default '',
  links jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_clients_lead_id on public.clients (lead_id);
create index if not exists idx_clients_email on public.clients (lower(email));
create index if not exists idx_clients_created_at on public.clients (created_at desc);

-- ============================================================================
-- 5. PROPOSALS
-- ============================================================================
create table if not exists public.proposals (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references public.leads(id) on delete set null,
  client_id uuid references public.clients(id) on delete set null,
  title text not null,
  details text not null default '',
  items jsonb not null default '[]'::jsonb,
  total_amount numeric(14, 2) not null default 0,
  status text not null default 'saved' check (status in ('saved', 'shared', 'completed', 'declined')),
  currency text not null default 'USD' check (currency in ('USD', 'LKR', 'GBP', 'AUD')),
  version text not null default 'v1.0',
  token text not null unique,
  signature_name text,
  signature_email text,
  signature_phone text,
  signature_data text,
  signed_at timestamptz,
  tech_stack text[] not null default '{}'::text[],
  timeline jsonb not null default '[]'::jsonb,
  scope_of_work text[] not null default '{}'::text[],
  payment_terms jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_proposals_updated_at on public.proposals;
create trigger trg_proposals_updated_at
before update on public.proposals
for each row execute function public.set_updated_at();

create index if not exists idx_proposals_lead_id on public.proposals (lead_id);
create index if not exists idx_proposals_client_id on public.proposals (client_id);
create index if not exists idx_proposals_token on public.proposals (token);
create index if not exists idx_proposals_created_at on public.proposals (created_at desc);

-- ============================================================================
-- 6. INVOICES
-- ============================================================================
create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  invoice_number text not null unique,
  client_id uuid not null references public.clients(id) on delete cascade,
  proposal_id uuid references public.proposals(id) on delete set null,
  issue_date timestamptz not null default now(),
  due_date timestamptz not null,
  items jsonb not null default '[]'::jsonb,
  total_amount numeric(14, 2) not null default 0,
  currency text not null default 'USD' check (currency in ('USD', 'LKR', 'GBP', 'AUD')),
  status text not null default 'unpaid' check (status in ('unpaid', 'paid')),
  payment_date timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_invoices_client_id on public.invoices (client_id);
create index if not exists idx_invoices_proposal_id on public.invoices (proposal_id);
create index if not exists idx_invoices_created_at on public.invoices (created_at desc);

-- ============================================================================
-- 7. ACCOUNT TRANSACTIONS
-- ============================================================================
create table if not exists public.account_transactions (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('income', 'expense')),
  amount numeric(14, 2) not null,
  category text not null,
  description text not null,
  date timestamptz not null default now(),
  reference_invoice_id uuid references public.invoices(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists idx_account_transactions_date on public.account_transactions (date desc);
create index if not exists idx_account_transactions_invoice_id on public.account_transactions (reference_invoice_id);

-- ============================================================================
-- 8. PROJECTS
-- ============================================================================
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  client_id uuid not null references public.clients(id) on delete cascade,
  proposal_id uuid references public.proposals(id) on delete set null,
  description text not null default '',
  start_date timestamptz not null,
  end_date timestamptz not null,
  status text not null default 'planning' check (status in ('planning', 'active', 'completed', 'on_hold')),
  created_at timestamptz not null default now()
);

create index if not exists idx_projects_client_id on public.projects (client_id);
create index if not exists idx_projects_proposal_id on public.projects (proposal_id);
create index if not exists idx_projects_created_at on public.projects (created_at desc);

-- ============================================================================
-- 9. PROJECT EMPLOYEES (Many-to-Many Junction Table)
-- ============================================================================
create table if not exists public.project_employees (
  project_id uuid not null references public.projects(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (project_id, employee_id)
);

create index if not exists idx_project_employees_employee_id on public.project_employees (employee_id);

-- ============================================================================
-- 10. TASKS
-- ============================================================================
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  description text not null default '',
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'review', 'completed')),
  assignee_id uuid references public.employees(id) on delete set null,
  due_date timestamptz,
  subtasks jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_tasks_project_id on public.tasks (project_id);
create index if not exists idx_tasks_assignee_id on public.tasks (assignee_id);

-- ============================================================================
-- 11. PROJECT SERVICES (Customizable Proposal Templates & Default Checklists)
-- ============================================================================
create table if not exists public.project_services (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  name text not null,
  category text not null default 'Web Development',
  title text not null,
  details text not null default '',
  currency text not null default 'LKR' check (currency in ('USD', 'LKR', 'GBP', 'AUD')),
  tech_stack text[] not null default '{}'::text[],
  scope_of_work text[] not null default '{}'::text[],
  timeline jsonb not null default '[]'::jsonb,
  items jsonb not null default '[]'::jsonb,
  payment_terms jsonb not null default '[]'::jsonb,
  default_checklist jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_project_services_updated_at on public.project_services;
create trigger trg_project_services_updated_at
before update on public.project_services
for each row execute function public.set_updated_at();

create index if not exists idx_project_services_active on public.project_services (is_active, created_at desc);

alter table public.proposals
  add column if not exists service_id uuid references public.project_services(id) on delete set null,
  add column if not exists project_checklist jsonb not null default '[]'::jsonb;

create index if not exists idx_proposals_service_id on public.proposals (service_id);

-- ============================================================================
-- 12. PROPOSAL CHECKLISTS (Auto-created for each signed proposal)
-- ============================================================================
create table if not exists public.proposal_checklists (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid not null unique references public.proposals(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  service_id uuid references public.project_services(id) on delete set null,
  title text not null,
  items jsonb not null default '[]'::jsonb,
  status text not null default 'in_progress' check (status in ('in_progress', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_proposal_checklists_updated_at on public.proposal_checklists;
create trigger trg_proposal_checklists_updated_at
before update on public.proposal_checklists
for each row execute function public.set_updated_at();

create index if not exists idx_proposal_checklists_proposal_id on public.proposal_checklists (proposal_id);
create index if not exists idx_proposal_checklists_client_id on public.proposal_checklists (client_id);
create index if not exists idx_proposal_checklists_created_at on public.proposal_checklists (created_at desc);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- Server routes authenticate either via SUPABASE_SERVICE_ROLE_KEY (bypasses RLS)
-- or via NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY + x-erp-backend-key verified
-- against SHA-256 hashes in private.backend_api_keys.
-- ============================================================================
alter table public.company_profiles enable row level security;
alter table public.employees enable row level security;
alter table public.leads enable row level security;
alter table public.clients enable row level security;
alter table public.proposals enable row level security;
alter table public.invoices enable row level security;
alter table public.account_transactions enable row level security;
alter table public.projects enable row level security;
alter table public.project_employees enable row level security;
alter table public.tasks enable row level security;

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated, service_role;

create table if not exists private.backend_api_keys (
  key_hash text primary key,
  description text,
  created_at timestamptz not null default now()
);
revoke all on table private.backend_api_keys from public, anon, authenticated;

create or replace function private.is_valid_backend_request()
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  raw_headers text;
  req_key text;
  computed_hash text;
begin
  raw_headers := pg_catalog.current_setting('request.headers', true);
  if raw_headers is null or raw_headers = '' then
    return false;
  end if;

  req_key := raw_headers::json ->> 'x-erp-backend-key';
  if req_key is null or req_key = '' then
    return false;
  end if;

  computed_hash := pg_catalog.encode(
    pg_catalog.sha256(pg_catalog.convert_to(req_key, 'UTF8')),
    'hex'
  );

  return exists (
    select 1
    from private.backend_api_keys
    where key_hash = computed_hash
  );
end;
$$;

revoke all on function private.is_valid_backend_request() from public;
grant execute on function private.is_valid_backend_request() to anon, authenticated, service_role;

grant select, insert, update, delete on table
  public.company_profiles,
  public.employees,
  public.leads,
  public.clients,
  public.proposals,
  public.invoices,
  public.account_transactions,
  public.projects,
  public.project_employees,
  public.tasks
to anon, authenticated, service_role;

create policy "Allow verified ERP backend" on public.company_profiles
  for all to anon, authenticated
  using ((select private.is_valid_backend_request()))
  with check ((select private.is_valid_backend_request()));

create policy "Allow verified ERP backend" on public.employees
  for all to anon, authenticated
  using ((select private.is_valid_backend_request()))
  with check ((select private.is_valid_backend_request()));

create policy "Allow verified ERP backend" on public.leads
  for all to anon, authenticated
  using ((select private.is_valid_backend_request()))
  with check ((select private.is_valid_backend_request()));

create policy "Allow verified ERP backend" on public.clients
  for all to anon, authenticated
  using ((select private.is_valid_backend_request()))
  with check ((select private.is_valid_backend_request()));

create policy "Allow verified ERP backend" on public.proposals
  for all to anon, authenticated
  using ((select private.is_valid_backend_request()))
  with check ((select private.is_valid_backend_request()));

create policy "Allow verified ERP backend" on public.invoices
  for all to anon, authenticated
  using ((select private.is_valid_backend_request()))
  with check ((select private.is_valid_backend_request()));

create policy "Allow verified ERP backend" on public.account_transactions
  for all to anon, authenticated
  using ((select private.is_valid_backend_request()))
  with check ((select private.is_valid_backend_request()));

create policy "Allow verified ERP backend" on public.projects
  for all to anon, authenticated
  using ((select private.is_valid_backend_request()))
  with check ((select private.is_valid_backend_request()));

create policy "Allow verified ERP backend" on public.project_employees
  for all to anon, authenticated
  using ((select private.is_valid_backend_request()))
  with check ((select private.is_valid_backend_request()));

create policy "Allow verified ERP backend" on public.tasks
  for all to anon, authenticated
  using ((select private.is_valid_backend_request()))
  with check ((select private.is_valid_backend_request()));

-- ============================================================================
-- OPTIONAL INITIAL SEED DATA
-- Creates a default company profile and initial admin login:
--   Email:    admin@tribetek.info
--   Password: Admin@123
-- (Change the password after logging in!)
-- ============================================================================
insert into public.company_profiles (company_name)
select 'Tribetek'
where not exists (select 1 from public.company_profiles);

insert into public.employees (name, email, role, status, password)
values (
  'System Admin',
  'admin@tribetek.info',
  'Administrator',
  'active',
  'a1b2c3d4e5f60718293a4b5c6d7e8f90:1c37796a9d206bc56ce3d6ac5920063a7406338bc76b46e5deec649f3a6da652be964960fc7174aaa5101d657a87d56b27f60def530124dd501a80ad1c355c5e'
)
on conflict (email) do nothing;
