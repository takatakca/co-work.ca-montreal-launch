-- Verify new CO-WORK schema in a throwaway PostgreSQL database.
-- This test MUST NOT be used with any actual TAKATAK Supabase project.
insert into auth.users(id) values
  ('11111111-1111-4111-8111-111111111111'),
  ('22222222-2222-4222-8222-222222222222'),
  ('33333333-3333-4333-8333-333333333333');
insert into public.clients(id) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb');
insert into cowork.tenants(id,slug,master_client_id,display_name) values
  ('aaaaaaaa-0000-4000-8000-000000000001','co-work','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','CO-WORK Test A'),
  ('bbbbbbbb-0000-4000-8000-000000000002','other-tenant','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','Other Test Tenant');
insert into cowork.staff_memberships(tenant_id,user_id,role) values
  ('aaaaaaaa-0000-4000-8000-000000000001','11111111-1111-4111-8111-111111111111','admin'),
  ('bbbbbbbb-0000-4000-8000-000000000002','22222222-2222-4222-8222-222222222222','staff');
insert into cowork.workspace_leads(id,tenant_id,first_name,last_name,email,payload_hash) values
  ('aaaaaaaa-0000-4000-8000-000000000011','aaaaaaaa-0000-4000-8000-000000000001','Synthetic','A','a@example.invalid',repeat('a',64)),
  ('bbbbbbbb-0000-4000-8000-000000000022','bbbbbbbb-0000-4000-8000-000000000002','Synthetic','B','b@example.invalid',repeat('b',64));

-- Anonymous clients do not have direct access to customer data.
do $$
begin
  if has_schema_privilege('anon','cowork','USAGE') then
    raise exception 'anonymous role has access to cowork schema';
  end if;
  if has_table_privilege('anon','cowork.workspace_leads','SELECT') or
     has_table_privilege('anon','cowork.workspace_leads','INSERT') then
    raise exception 'anonymous direct lead table access is forbidden';
  end if;
  if has_table_privilege('authenticated','cowork.workspace_leads','INSERT') or
     has_table_privilege('authenticated','cowork.staff_memberships','UPDATE') then
    raise exception 'browser is not allowed to write leads/roles directly';
  end if;
  if has_column_privilege('authenticated','cowork.workspace_leads','email','UPDATE') then
    raise exception 'browser could rewrite customer email';
  end if;
  if not has_column_privilege('authenticated','cowork.workspace_leads','status','UPDATE') then
    raise exception 'authorized staff must have status update grant';
  end if;
end
$$;

-- Staff A sees only tenant A, not B.
begin;
set local role authenticated;
set local request.jwt.claim.sub = '11111111-1111-4111-8111-111111111111';
do $$
begin
  if (select count(*) from cowork.workspace_leads) <> 1
     or (select count(*) from cowork.workspace_leads where tenant_id='aaaaaaaa-0000-4000-8000-000000000001') <> 1
     or (select count(*) from cowork.tenants) <> 1
     or (select count(*) from cowork.staff_memberships) <> 1 then
    raise exception 'tenant A isolation failed';
  end if;
end
$$;
update cowork.workspace_leads set status='contacted'
where id='aaaaaaaa-0000-4000-8000-000000000011';
rollback;

-- Staff B sees only tenant B.
begin;
set local role authenticated;
set local request.jwt.claim.sub = '22222222-2222-4222-8222-222222222222';
do $$
begin
  if (select count(*) from cowork.workspace_leads) <> 1
     or (select count(*) from cowork.workspace_leads where tenant_id='bbbbbbbb-0000-4000-8000-000000000002') <> 1 then
    raise exception 'tenant B isolation failed';
  end if;
end
$$;
rollback;

-- Authenticated without membership gets zero CO-WORK leads.
begin;
set local role authenticated;
set local request.jwt.claim.sub = '33333333-3333-4333-8333-333333333333';
do $$
begin
  if (select count(*) from cowork.workspace_leads) <> 0
     or (select count(*) from cowork.tenants) <> 0 then
    raise exception 'unentitled auth user gained a CO-WORK tenant';
  end if;
end
$$;
rollback;

-- Dedicated API role is tenant-scoped and cannot touch shared master data.
do $$
begin
  if not has_table_privilege('cowork_api','cowork.workspace_leads','INSERT')
     or has_table_privilege('cowork_api','public.clients','SELECT') then
    raise exception 'scoped API privileges missing or too broad';
  end if;
  if has_table_privilege('cowork_api','cowork.api_principal_tenants','SELECT')
     or has_table_privilege('cowork_api','cowork.api_principal_tenants','INSERT')
     or has_table_privilege('cowork_api','cowork.api_principal_tenants','UPDATE') then
    raise exception 'API login can change immutable owner-bound tenant mapping';
  end if;
  if has_schema_privilege('cowork_api','auth','USAGE') then
    raise exception 'scoped API must not get auth schema access';
  end if;
end
$$;

begin;
set local role cowork_api;
set local app.cowork_tenant_id = 'aaaaaaaa-0000-4000-8000-000000000001';
do $$
begin
  -- `set role` from an unbound postgres session MUST NOT inherit a tenant
  -- simply because its mutable GUC was set to a real tenant UUID.
  if (select count(*) from cowork.workspace_leads) <> 0
     or (select count(*) from cowork.staff_memberships) <> 0 then
    raise exception 'unbound database session can impersonate a CO-WORK tenant';
  end if;
end
$$;
update cowork.workspace_leads set status='contacted'
where tenant_id='aaaaaaaa-0000-4000-8000-000000000001';
rollback;

begin;
set local role cowork_api;
set local app.cowork_tenant_id = 'bbbbbbbb-0000-4000-8000-000000000002';
do $$
begin
  if (select count(*) from cowork.workspace_leads) <> 0
     or (select count(*) from cowork.staff_memberships) <> 0 then
    raise exception 'unbound database session can impersonate tenant B';
  end if;
end
$$;
rollback;

-- Sensitive request rows are readable/editable only by CO-WORK admins.
-- An ordinary staff member in the SAME tenant must not see them.
insert into auth.users(id) values ('44444444-4444-4444-8444-444444444444');
insert into cowork.staff_memberships(tenant_id,user_id,role) values
  ('aaaaaaaa-0000-4000-8000-000000000001','44444444-4444-4444-8444-444444444444','staff');
insert into cowork.workspace_leads(
  id,tenant_id,first_name,last_name,email,payload_hash,request_kind
) values (
  'aaaaaaaa-0000-4000-8000-000000000033',
  'aaaaaaaa-0000-4000-8000-000000000001',
  'Private','Synthetic','privacy@example.invalid',repeat('c',64),'privacy'
);

begin;
set local role authenticated;
set local request.jwt.claim.sub = '11111111-1111-4111-8111-111111111111';
do $$
begin
  if (select count(*) from cowork.workspace_leads where request_kind='privacy') <> 1 then
    raise exception 'tenant A admin cannot see privacy request';
  end if;
end
$$;
rollback;

begin;
set local role authenticated;
set local request.jwt.claim.sub = '44444444-4444-4444-8444-444444444444';
do $$
begin
  if (select count(*) from cowork.workspace_leads) <> 1
     or (select count(*) from cowork.workspace_leads where request_kind='privacy') <> 0 then
    raise exception 'CO-WORK staff can read admin-only privacy requests';
  end if;
end
$$;
rollback;

select 'CO-WORK isolated schema / RLS fixture: PASS' as result;
