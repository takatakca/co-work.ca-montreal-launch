-- Run as disposable fixture owner after base schema, fixture and API login.
begin;
insert into cowork.smtp_outbox(tenant_id,lead_id) values
('bbbbbbbb-0000-4000-8000-000000000002','bbbbbbbb-0000-4000-8000-000000000022');
set session authorization cowork_app_test;
set local app.cowork_tenant_id='aaaaaaaa-0000-4000-8000-000000000001';
insert into cowork.smtp_outbox(tenant_id,lead_id) values
('aaaaaaaa-0000-4000-8000-000000000001','aaaaaaaa-0000-4000-8000-000000000011') on conflict do nothing;
insert into cowork.smtp_outbox(tenant_id,lead_id) values
('aaaaaaaa-0000-4000-8000-000000000001','aaaaaaaa-0000-4000-8000-000000000011') on conflict do nothing;
do $$ begin
 if (select count(*) from cowork.smtp_outbox)<>1 then raise exception 'outbox isolation/dedup failed'; end if;
 begin
 insert into cowork.smtp_outbox(tenant_id,lead_id) values
 ('aaaaaaaa-0000-4000-8000-000000000001','bbbbbbbb-0000-4000-8000-000000000022');
 raise exception 'cross tenant lead accepted';
 exception when insufficient_privilege then null; end;
end $$;
set local app.cowork_tenant_id='bbbbbbbb-0000-4000-8000-000000000002';
do $$ begin if (select count(*) from cowork.smtp_outbox)<>0 then raise exception 'tenant spoof accepted'; end if; end $$;
reset session authorization;
rollback;
select 'outbox isolation PASS';
