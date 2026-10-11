-- CO WORK.CA read-only production integration preflight.
-- DO NOT paste credentials or customer records in issue/comments.
-- Execute ONLY within the CORRECT owner-approved existing CO-WORK Supabase project.
-- No DDL, DML, secret reads, roles assignments, or customer-data queries here.
-- Unknown project / table names: stop; never use unrelated TAKATAK databases.

-- 1: Ensure expected objects and row-level security exist.
select
  n.nspname as schema_name,
  c.relname as table_name,
  c.relrowsecurity as rls_enabled,
  c.relforcerowsecurity as rls_forced
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind = 'r'
  and c.relname in ('workspace_leads', 'user_roles')
order by c.relname;

-- 2: See current SELECT / INSERT / UPDATE / DELETE policy identities.
-- Never export customer rows to prove RLS.
select
  schemaname,
  tablename,
  policyname,
  cmd,
  roles::text as roles,
  case when qual is null then false else true end as has_using_expression,
  case when with_check is null then false else true end as has_with_check_expression
from pg_policies
where schemaname = 'public'
  and tablename in ('workspace_leads', 'user_roles')
order by tablename, cmd, policyname;

-- 3: Confirm expected column set (names and types only).
select table_name, column_name, data_type, is_nullable
from information_schema.columns
where table_schema = 'public'
  and table_name in ('workspace_leads', 'user_roles')
order by table_name, ordinal_position;

-- 4: Permission check on role gate, ONLY if public.has_role exists.
-- A migration in this repository revoked EXECUTE from authenticated;
-- whether policies still operate requires actual permission + browser tests.
select
  p.proname as function_name,
  pg_get_function_identity_arguments(p.oid) as arguments,
  has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated_may_execute,
  p.prosecdef as security_definer
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname = 'has_role';

-- 5: Verify actual external application flows separately in a protected HTTPS
-- preview. Submit a distinctive fake test lead from a non-admin visitor,
-- ensure admin sees it, verify a non-staff session cannot SELECT it, then
-- delete ONLY the distinctive TEST row under authorized operator control.
-- DO NOT run blanket DELETE, TRUNCATE, schema modifications, or full data exports.
