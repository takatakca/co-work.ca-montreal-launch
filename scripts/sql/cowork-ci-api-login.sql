-- DISPOSABLE CI ONLY; do NOT execute in any actual TAKATAK database.
create role cowork_app_test login password 'local-ci-only' in role cowork_api;
-- The DB OWNER must approve/bind the login before it sees tenant rows;
-- login cannot read/write cowork.api_principal_tenants.
insert into cowork.api_principal_tenants(login_role, tenant_id)
values ('cowork_app_test', 'aaaaaaaa-0000-4000-8000-000000000001');
