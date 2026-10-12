-- CO-WORK.CA / TAKATAK User Official Dashboard V1 read-only schema preflight.
-- This file DOES NOT create any table, role, user, client, mapping or customer row.
-- Use in the existing owner-authorized TAKATAK V1 Supabase SQL Editor ONLY.
-- Never query/print actual customer lead rows to chat.
-- Before migration, the missing CO-WORK results shown below are EXPECTED.

-- 1. Expected existing central authority vs proposed product isolation.
select
  to_regclass('public.clients') is not null as master_clients_exist,
  to_regclass('public.business_brands') is not null as master_brands_exist,
  to_regclass('cowork.tenants') is not null as cowork_tenants_exist,
  to_regclass('cowork.staff_memberships') is not null as cowork_staff_exist,
  to_regclass('cowork.workspace_leads') is not null as cowork_leads_exist,
  to_regclass('public.workspace_leads') is not null as legacy_public_cowork_leads_exist,
  to_regclass('public.user_roles') is not null as legacy_public_cowork_roles_exist;

-- 2. List metadata for proposed product tables only (no PII, no data reads).
select
  n.nspname as schema_name,
  c.relname as table_name,
  c.relrowsecurity as rls_enabled,
  c.relforcerowsecurity as rls_forced
from pg_class c
join pg_namespace n on n.oid=c.relnamespace
where n.nspname='cowork' and c.relkind in ('r','p')
order by c.relname;

-- 3. Never grant anonymous access to raw lead data.
select
  'anon' as role_name,
  has_schema_privilege('anon','public','USAGE') as public_schema_usage,
  case when to_regclass('cowork.workspace_leads') is not null
       then has_table_privilege('anon','cowork.workspace_leads','SELECT')
       else null end as anon_can_read_cowork_leads,
  case when to_regclass('cowork.workspace_leads') is not null
       then has_table_privilege('anon','cowork.workspace_leads','INSERT')
       else null end as anon_can_insert_cowork_leads;

-- 4. Verify tenant-scoped security policies once migration is approved.
select schemaname, tablename, policyname, cmd, roles::text as roles
from pg_policies where schemaname='cowork'
order by tablename,cmd,policyname;

-- 5. Verify function ownership and access metadata only.
select
  n.nspname as schema_name,
  p.proname as function_name,
  p.prosecdef as security_definer
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='cowork' and p.proname='staff_has_access';

-- 6. Exact CO-WORK master records remain unregistered as of 2026-10-11.
-- Never invent/seed a client UUID. Match real approved legal business name
-- and master brand/domain registration through the TAKATAK control plane.
-- No production user or customer records are included in this report.

-- 7. Public client configuration still references a separate historical
-- Supabase project. Do NOT paste secrets or switch frontend project URL until
-- migration and auth transition pass end-to-end tenant isolation testing.
