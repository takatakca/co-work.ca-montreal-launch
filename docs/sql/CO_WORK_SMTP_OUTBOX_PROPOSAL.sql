-- REVIEW ONLY. Apply in disposable CI/staging after base schema; never automatically in production.
begin;
create table cowork.smtp_outbox (
 id uuid primary key default gen_random_uuid(),
 tenant_id uuid not null references cowork.tenants(id) on delete restrict,
 lead_id uuid not null references cowork.workspace_leads(id) on delete cascade,
 created_at timestamptz not null default now(),
 next_attempt_at timestamptz not null default now(),
 attempts integer not null default 0 check(attempts between 0 and 8),
 state text not null default 'pending' check(state in ('pending','leased','sent','dead')),
 lease_until timestamptz,
 lease_token uuid,
 unique(tenant_id,lead_id)
);
alter table cowork.smtp_outbox enable row level security;
revoke all on cowork.smtp_outbox from public, anon, authenticated;
grant select, insert, update(state,attempts,next_attempt_at,lease_until,lease_token) on cowork.smtp_outbox to cowork_api;
create policy cowork_outbox_read on cowork.smtp_outbox for select to cowork_api using(cowork.api_tenant_access(tenant_id));
create policy cowork_outbox_insert on cowork.smtp_outbox for insert to cowork_api with check(
 cowork.api_tenant_access(tenant_id) and exists(select 1 from cowork.workspace_leads l where l.id=lead_id and l.tenant_id=smtp_outbox.tenant_id)
);
create policy cowork_outbox_update on cowork.smtp_outbox for update to cowork_api using(cowork.api_tenant_access(tenant_id)) with check(cowork.api_tenant_access(tenant_id));
create index cowork_outbox_due on cowork.smtp_outbox(tenant_id,next_attempt_at) where state in ('pending','leased');
commit;
-- No recipient, message body or customer PII stored here.
-- Worker must atomically claim with FOR UPDATE SKIP LOCKED, bounded lease,
-- compare lease_token on completion, cap retries, and acknowledge SMTP
-- acceptance only. Delivery is at-least-once, not exactly-once.
-- Enqueue within same transaction as lead insert before enabling worker.
