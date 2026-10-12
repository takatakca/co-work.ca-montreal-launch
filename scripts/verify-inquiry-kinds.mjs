import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inquiryKindFromSearch, inquiryLabels, publicInquiryKinds } from '../src/lib/inquiry-kind.ts';

for (const kind of publicInquiryKinds) {
  assert.equal(inquiryKindFromSearch(`?request=${kind}`), kind);
  assert.ok(inquiryLabels[kind].en);
  assert.ok(inquiryLabels[kind].fr);
}
assert.equal(inquiryKindFromSearch(''), 'workspace');
assert.equal(inquiryKindFromSearch('?request=other'), 'workspace');
assert.equal(inquiryKindFromSearch('?request=operator'), 'workspace');
assert.equal(inquiryKindFromSearch('?request=privacy&request=workspace'), 'privacy');
assert.equal(inquiryKindFromSearch('?next=https%3A%2F%2Fevil.invalid&request=accessibility'), 'accessibility');

const pages = readFileSync(new URL('../src/components/site/static-bodies.tsx', import.meta.url), 'utf8');
const component = readFileSync(new URL('../src/components/site/LeadForm.tsx', import.meta.url), 'utf8');
const api = readFileSync(new URL('../server/src/routes/cowork.ts', import.meta.url), 'utf8');
for (const kind of ['privacy','accessibility']) {
  assert.match(pages, new RegExp(`\\?request=${kind}#lead`), `missing deep link for ${kind}`);
  assert.ok(api.includes(`'${kind}'`), `tenant API must accept ${kind}`);
}
assert.ok(component.includes('requestKind, consent: true'), 'web requests must send category to protected API');
assert.ok(component.includes('sensitiveRequest && !siteConfig.coworkTenantApiEnabled'), 'sensitive inquiry must not use legacy database');
assert.ok(!component.includes('I agree to receive follow-up communications'), 'form consent must not imply marketing subscription');

const siteConfig = readFileSync(new URL('../src/config/site.ts', import.meta.url), 'utf8');
const operator = readFileSync(new URL('../src/components/site/OperatorForm.tsx', import.meta.url), 'utf8');
const dockerfile = readFileSync(new URL('../Dockerfile.coolify', import.meta.url), 'utf8');
assert.ok(siteConfig.includes('legacyLeadsEnabled ='), 'legacy lead opt-in must be explicit');
assert.ok(siteConfig.includes('VITE_COWORK_LEGACY_LEADS_ENABLED === "true"'), 'never enable legacy automatically');
assert.ok(component.includes('siteConfig.legacyLeadsEnabled && !siteConfig.coworkTenantApiEnabled'),
  'workspace lead form must deny legacy direct inserts without opt-in');
assert.ok(operator.includes('siteConfig.legacyLeadsEnabled && siteConfig.authEnabled'),
  'operator form must deny historical Supabase insert without opt-in');
assert.ok(dockerfile.includes('ARG VITE_COWORK_LEGACY_LEADS_ENABLED="false"'),
  'production image must disable historical customer PII routing by default');

console.log('CO-WORK inquiry routing and consent checks passed.');
