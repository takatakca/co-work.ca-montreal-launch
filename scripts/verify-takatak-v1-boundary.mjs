import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const sql = readFileSync(new URL("../docs/sql/CO_WORK_TAKATAK_V1_SCHEMA_PROPOSAL.sql", import.meta.url), "utf8");
const cleaned = sql.replace(/--[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
for(const name of ["cowork.tenants", "cowork.staff_memberships", "cowork.workspace_leads", "cowork.api_principal_tenants"]){
  assert.ok(cleaned.includes(`create table if not exists ${name}`), `missing table ${name}`);
  assert.ok(cleaned.includes(`alter table ${name} enable row level security`), `missing RLS ${name}`);
}
assert.match(cleaned, /references public\.clients\(id\)/);
assert.match(cleaned, /references auth\.users\(id\)/);
assert.match(cleaned, /tenant_id uuid not null/);
assert.match(cleaned, /source_request_id uuid unique/);
assert.match(cleaned, /revoke all on all tables in schema cowork from public, anon, authenticated/);
assert.match(cleaned, /create policy cowork_leads_tenant_staff_read/);
assert.match(cleaned, /create policy cowork_leads_tenant_staff_status_update/);
assert.match(cleaned, /staff_has_access\(tenant_id\)/);
assert.match(cleaned, /grant update\(status\) on cowork\.workspace_leads to authenticated/);
assert.match(cleaned, /create or replace function cowork\.api_tenant_access\(p_tenant_id uuid\)/);
assert.match(cleaned, /binding\.login_role = session_user::name/);
assert.match(cleaned, /binding\.tenant_id = p_tenant_id/);
assert.match(cleaned, /current_setting\('app\.cowork_tenant_id', true\)/);
assert.match(cleaned, /revoke all on cowork\.api_principal_tenants from public, anon, authenticated, cowork_api/);
assert.match(cleaned, /using \(cowork\.api_tenant_access\(tenant_id\)\)/);
assert.ok(!/using\s*\(tenant_id\s*=\s*nullif\(current_setting\('app\.cowork_tenant_id'/i.test(cleaned),
  "API tenant RLS must not trust a caller-controlled GUC without an owner-bound login");

assert.ok(!/grant\s+(?:all|insert|update|select)\s+on\s+(?:cowork\.|all tables in schema cowork)[^;]*\s+to\s+anon\b/i.test(cleaned), "CO-WORK anonymous table grants forbidden");
assert.ok(!/create\s+(?:table|schema)\s+(?:if not exists\s+)?public\./i.test(cleaned), "Do not modify shared public tables in CO-WORK schema proposal");
assert.ok(!/\b(?:insert\s+into|delete\s+from|truncate\s+table|drop\s+table|drop\s+schema|alter\s+table\s+public\.)\b/i.test(cleaned), "Migration proposal must not mutate existing public data");
// Independent guard against reintroducing legacy direct public table reads
// in the NEW CO-WORK frontend. This does not migrate/delete historical users.
const adminPage = readFileSync(new URL("../src/routes/admin.leads.tsx", import.meta.url), "utf8");
const authHelpers = readFileSync(new URL("../src/lib/auth.ts", import.meta.url), "utf8");
const staffApi = readFileSync(new URL("../server/src/routes/cowork.ts", import.meta.url), "utf8");
for (const [label, code] of [["admin UI", adminPage], ["Auth navigation helper", authHelpers]]) {
  assert.doesNotMatch(code, /\.from\(["'](?:user_roles|workspace_leads)["']\)/,
    `${label} must not read or mutate legacy public role/lead tables`);
}
assert.match(adminPage, /!siteConfig\.authEnabled\s*\|\|\s*!siteConfig\.coworkTenantApiEnabled/,
  "Staff UI must fail closed unless TAKATAK Auth and the isolated tenant API are approved");
assert.match(authHelpers, /\/api\/v1\/cowork\/me\/access/,
  "Staff navigation must use CO-WORK-scoped server entitlement");
assert.match(staffApi, /app\.get\('\/api\/v1\/cowork\/me\/access'/,
  "Server must provide its staff access verification endpoint");
assert.match(staffApi, /const staff = await requireCoworkStaff\(request\)/,
  "Staff endpoint must enforce canonical Auth and tenant membership");
const previewSession = readFileSync(new URL("../src/hooks/use-session.ts", import.meta.url), "utf8");
const authCallback = readFileSync(new URL("../src/components/site/AuthCallback.tsx", import.meta.url), "utf8");
assert.match(previewSession, /if \(!siteConfig\.authEnabled\)/,
  "Preview must not initialize unapproved or legacy browser Auth sessions");
assert.match(authCallback, /if \(!siteConfig\.authEnabled\)/,
  "Auth callback must reject session exchange on unapproved preview");


console.log("CO-WORK schema isolation checks passed — proposal only; NOT applied to database.");
