-- CO-WORK.CA / TAKATAK User Official Dashboard V1
-- ISOLATED SCHEMA PROPOSAL — NOT EXECUTED, NOT AN AUTOMATIC MIGRATION.
-- 2026-10-11: Existing TAKATAK V1 Supabase database was inspected READ-ONLY:
--   * no schema/table for CO-WORK workspace_leads/user_roles
--   * no exact CO-WORK client, brand or domain mapping found
--   * frontend's historical Lovable Supabase ref is DIFFERENT.
-- STOP before applying this document until the shared production database
-- has been backed up, the tenant/client mapping is approved, and staging RLS
-- tests demonstrate isolation. No legacy customer records are migrated here.
--
-- This is a schema owned by CO-WORK, not a new master identity or CRM.
-- Global identities remain in TAKATAK auth.users / master identities.
-- No public/anon REST table access, and no production seed or user grants.
-- Server-side submission needs its own authenticated and rate-limited API,
-- with server-only credentials in Coolify. Never put service_role in VITE_*.

begin;

create schema if not exists cowork;

-- The master platform remains authority for the external client mapping.
-- Do not invent a master client id; create/attach it using the authorized
-- TAKATAK membership provisioning workflow outside this script.
create table if not exists cowork.tenants (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  master_client_id uuid unique references public.clients(id) on delete restrict,
  display_name text not null,
  created_at timestamptz not null default now(),
  constraint cowork_tenants_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint cowork_tenants_display_name_length check (char_length(display_name) between 1 and 150)
);

-- Memberships MUST be provisioned by the trusted back office, not browser
-- requests. Authentication in this project alone does NOT confer CO-WORK access.
create table if not exists cowork.staff_memberships (
  tenant_id uuid not null references cowork.tenants(id) on delete restrict,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin','staff')),
  created_at timestamptz not null default now(),
  primary key (tenant_id,user_id)
);

create table if not exists cowork.workspace_leads (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references cowork.tenants(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  first_name text not null check (char_length(first_name) between 1 and 100),
  last_name text not null check (char_length(last_name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 320),
  phone text,
  company text,
  team_size text,
  workspace_interest text,
  preferred_neighborhood text,
  message text check (message is null or char_length(message) <= 4000),
  source_path text,
  language text not null default 'en' check (language in ('en','fr')),
  status text not null default 'new'
    check (status in ('new','contacted','qualified','closed','spam')),
  request_kind text not null default 'workspace'
    check (request_kind in ('workspace','operator','privacy','accessibility')),
  -- Idempotent ingress: trusted API assigns a unique id per accepted request.
  source_request_id uuid unique,
  -- Hash of normalized submitted fields: prevents returning a successful
  -- idempotent receipt for a different payload with the same request UUID.
  payload_hash text not null check (payload_hash ~ '^[a-f0-9]{64}

create index if not exists cowork_leads_tenant_created_idx
  on cowork.workspace_leads(tenant_id,created_at desc);
create index if not exists cowork_leads_tenant_status_idx
  on cowork.workspace_leads(tenant_id,status);

-- RLS enabled on every tenant-owned table. The app MUST NOT automatically
-- grant access to a TAKATAK master-admin role in an unrelated tenant.
alter table cowork.tenants enable row level security;
alter table cowork.staff_memberships enable row level security;
alter table cowork.workspace_leads enable row level security;

-- This function is deliberately tenant-scoped, checks auth.uid(), and has
-- fixed search_path to prevent search-path substitution of privileged objects.
-- It is not a grant endpoint; membership mutations are server/admin only.
create or replace function cowork.staff_has_access(
  p_tenant_id uuid,
  p_roles text[] default array['admin','staff']::text[]
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(auth.uid(), '00000000-0000-0000-0000-000000000000'::uuid) <> '00000000-0000-0000-0000-000000000000'::uuid
     and exists(
        select 1
        from cowork.staff_memberships sm
        where sm.tenant_id = p_tenant_id
          and sm.user_id = auth.uid()
          and sm.role = any(p_roles)
     );
$$;
revoke all on function cowork.staff_has_access(uuid,text[]) from public, anon;
grant execute on function cowork.staff_has_access(uuid,text[]) to authenticated;

-- Grant only a role's minimal privileges. RLS gates read/update by tenant.
revoke all on schema cowork from public, anon;
revoke all on all tables in schema cowork from public, anon, authenticated;

grant usage on schema cowork to authenticated;
grant select on cowork.tenants to authenticated;
grant select on cowork.staff_memberships to authenticated;
grant select on cowork.workspace_leads to authenticated;
grant update(status) on cowork.workspace_leads to authenticated;

-- Authenticated users can see only their memberships.
create policy cowork_membership_own_read
on cowork.staff_memberships for select to authenticated
using (user_id = (select auth.uid()));

create policy cowork_tenant_staff_read
on cowork.tenants for select to authenticated
using (cowork.staff_has_access(id));

create policy cowork_leads_tenant_staff_read
on cowork.workspace_leads for select to authenticated
using (cowork.staff_has_access(tenant_id));

create policy cowork_leads_tenant_staff_status_update
on cowork.workspace_leads for update to authenticated
using (cowork.staff_has_access(tenant_id))
with check (cowork.staff_has_access(tenant_id));

-- No anon INSERT/SELECT grant or RLS policy. Browser-submitted leads must go
-- through an approved rate-limited tenant-scoped API (not yet implemented).
-- A dedicated server-side service role may write rows after sanitization,
-- explicit tenant resolution, abuse controls and idempotency enforcement.
grant usage on schema cowork to service_role;
grant all on cowork.tenants, cowork.staff_memberships, cowork.workspace_leads
to service_role;

-- A dedicated NOLOGIN role; the database operator separately creates a
-- login cowork_app_* and grants cowork_api membership, with its credential
-- stored only in Coolify. NEVER use postgres, service_role, or shared app
-- owner credentials in the CO-WORK API. No password is created here.
do $
begin
  if not exists (select 1 from pg_roles where rolname = 'cowork_api') then
    create role cowork_api nologin;
  end if;
end $;
grant usage on schema cowork to cowork_api;
grant select on cowork.tenants, cowork.staff_memberships, cowork.workspace_leads to cowork_api;
grant insert, update(status, updated_at) on cowork.workspace_leads to cowork_api;

-- The dedicated API role is restricted to the explicitly set transaction-
-- local tenant id. Neither login nor other customer tables are granted.
create policy cowork_api_tenant_read
on cowork.tenants for select to cowork_api
using (id = nullif(current_setting('app.cowork_tenant_id', true), '')::uuid);

create policy cowork_api_membership_read
on cowork.staff_memberships for select to cowork_api
using (tenant_id = nullif(current_setting('app.cowork_tenant_id', true), '')::uuid);

create policy cowork_api_leads_read
on cowork.workspace_leads for select to cowork_api
using (tenant_id = nullif(current_setting('app.cowork_tenant_id', true), '')::uuid);

create policy cowork_api_leads_insert
on cowork.workspace_leads for insert to cowork_api
with check (tenant_id = nullif(current_setting('app.cowork_tenant_id', true), '')::uuid);

create policy cowork_api_leads_status_update
on cowork.workspace_leads for update to cowork_api
using (tenant_id = nullif(current_setting('app.cowork_tenant_id', true), '')::uuid)
with check (tenant_id = nullif(current_setting('app.cowork_tenant_id', true), '')::uuid);

commit;

-- OPERATOR ACCEPTANCE (read-only; AFTER STAGING APPROVAL):
-- 1) Verify anon cannot SELECT, INSERT or UPDATE any cowork.* tables.
-- 2) Verify a user in tenant A cannot read tenant B's lead/status/memberships.
-- 3) Verify auth users without a membership see no CO-WORK admin data.
-- 4) Verify staff cannot self-grant a role; only trusted back office can.
-- 5) Verify server API rate-limit/consent/honeypot/idempotency tests.
-- 6) Require full source DB backup, tested restore and security review.
-- 7) Only after successful migration and API contract, expose cowork schema
--    to Supabase Data API if the chosen app architecture requires it.
)
);

create index if not exists cowork_leads_tenant_created_idx
  on cowork.workspace_leads(tenant_id,created_at desc);
create index if not exists cowork_leads_tenant_status_idx
  on cowork.workspace_leads(tenant_id,status);

-- RLS enabled on every tenant-owned table. The app MUST NOT automatically
-- grant access to a TAKATAK master-admin role in an unrelated tenant.
alter table cowork.tenants enable row level security;
alter table cowork.staff_memberships enable row level security;
alter table cowork.workspace_leads enable row level security;

-- This function is deliberately tenant-scoped, checks auth.uid(), and has
-- fixed search_path to prevent search-path substitution of privileged objects.
-- It is not a grant endpoint; membership mutations are server/admin only.
create or replace function cowork.staff_has_access(
  p_tenant_id uuid,
  p_roles text[] default array['admin','staff']::text[]
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(auth.uid(), '00000000-0000-0000-0000-000000000000'::uuid) <> '00000000-0000-0000-0000-000000000000'::uuid
     and exists(
        select 1
        from cowork.staff_memberships sm
        where sm.tenant_id = p_tenant_id
          and sm.user_id = auth.uid()
          and sm.role = any(p_roles)
     );
$$;
revoke all on function cowork.staff_has_access(uuid,text[]) from public, anon;
grant execute on function cowork.staff_has_access(uuid,text[]) to authenticated;

-- Grant only a role's minimal privileges. RLS gates read/update by tenant.
revoke all on schema cowork from public, anon;
revoke all on all tables in schema cowork from public, anon, authenticated;

grant usage on schema cowork to authenticated;
grant select on cowork.tenants to authenticated;
grant select on cowork.staff_memberships to authenticated;
grant select on cowork.workspace_leads to authenticated;
grant update(status) on cowork.workspace_leads to authenticated;

-- Authenticated users can see only their memberships.
create policy cowork_membership_own_read
on cowork.staff_memberships for select to authenticated
using (user_id = (select auth.uid()));

create policy cowork_tenant_staff_read
on cowork.tenants for select to authenticated
using (cowork.staff_has_access(id));

create policy cowork_leads_tenant_staff_read
on cowork.workspace_leads for select to authenticated
using (cowork.staff_has_access(tenant_id));

create policy cowork_leads_tenant_staff_status_update
on cowork.workspace_leads for update to authenticated
using (cowork.staff_has_access(tenant_id))
with check (cowork.staff_has_access(tenant_id));

-- No anon INSERT/SELECT grant or RLS policy. Browser-submitted leads must go
-- through an approved rate-limited tenant-scoped API (not yet implemented).
-- A dedicated server-side service role may write rows after sanitization,
-- explicit tenant resolution, abuse controls and idempotency enforcement.
grant usage on schema cowork to service_role;
grant all on cowork.tenants, cowork.staff_memberships, cowork.workspace_leads
to service_role;

commit;

-- OPERATOR ACCEPTANCE (read-only; AFTER STAGING APPROVAL):
-- 1) Verify anon cannot SELECT, INSERT or UPDATE any cowork.* tables.
-- 2) Verify a user in tenant A cannot read tenant B's lead/status/memberships.
-- 3) Verify auth users without a membership see no CO-WORK admin data.
-- 4) Verify staff cannot self-grant a role; only trusted back office can.
-- 5) Verify server API rate-limit/consent/honeypot/idempotency tests.
-- 6) Require full source DB backup, tested restore and security review.
-- 7) Only after successful migration and API contract, expose cowork schema
--    to Supabase Data API if the chosen app architecture requires it.
