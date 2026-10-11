import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const sql = readFileSync(new URL("../docs/sql/CO_WORK_TAKATAK_V1_SCHEMA_PROPOSAL.sql", import.meta.url), "utf8");
const cleaned = sql.replace(/--[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
for(const name of ["cowork.tenants", "cowork.staff_memberships", "cowork.workspace_leads"]){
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
assert.ok(!/grant\s+(?:all|insert|update|select)\s+on\s+(?:cowork\.|all tables in schema cowork)[^;]*\s+to\s+anon\b/i.test(cleaned), "CO-WORK anonymous table grants forbidden");
assert.ok(!/create\s+(?:table|schema)\s+(?:if not exists\s+)?public\./i.test(cleaned), "Do not modify shared public tables in CO-WORK schema proposal");
assert.ok(!/\b(?:insert\s+into|delete\s+from|truncate\s+table|drop\s+table|drop\s+schema|alter\s+table\s+public\.)\b/i.test(cleaned), "Migration proposal must not mutate existing public data");
console.log("CO-WORK schema isolation checks passed — proposal only; NOT applied to database.");
