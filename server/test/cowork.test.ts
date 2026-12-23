// Uses Fastify.inject against the app only; no provider token or DB access.
import assert from 'node:assert/strict';
import { test } from 'node:test';

// server.ts must not auto-listen when imported in an integration test.
process.env.VITEST = '1';
process.env.COWORK_API_ONLY = 'true';
delete process.env.COWORK_DATABASE_URL;
delete process.env.COWORK_TENANT_ID;
delete process.env.COWORK_AUTH_PROJECT_REF;

// The same Node test run also executes the isolated Supabase JWT verifier tests.
await import('./supabase-jwt.test.ts');

const { buildServer } = await import('../src/server.ts');

test('unconfigured CO-WORK API fails closed without touching other products', async () => {
  const app = await buildServer();
  await app.ready();
  try {
    // Dedicated tenant service must not expose the legacy Prisma routes.
    const legacyPublic = await app.inject({ method: 'POST', url: '/api/leads', payload: {} });
    const legacyAdmin = await app.inject({ method: 'GET', url: '/api/admin/leads' });
    assert.equal(legacyPublic.statusCode, 404);
    assert.equal(legacyAdmin.statusCode, 404);

    const status = await app.inject({ method: 'GET', url: '/api/v1/cowork/status' });
    assert.equal(status.statusCode, 200);
    assert.deepEqual(status.json(), { configured: false, ready: false, status: 'unverified' });

    const readiness = await app.inject({ method: 'GET', url: '/readyz' });
    assert.equal(readiness.statusCode, 503);
    assert.deepEqual(readiness.json(), { ok: false, ready: false, reason: 'not_configured' });

    const body = {
      firstName: 'Synthetic', lastName: 'Visitor', email: 'test@example.invalid',
      consent: true, language: 'en', requestKind: 'workspace',
    };
    const notReady = await app.inject({ method: 'POST', url: '/api/v1/cowork/leads', payload: body });
    assert.equal(notReady.statusCode, 503);
    assert.equal(notReady.json().error.code, 'cowork_not_configured');
    assert.ok(!notReady.json().id);

    const bot = await app.inject({ method: 'POST', url: '/api/v1/cowork/leads', payload: { ...body, website: 'spam.example' } });
    assert.equal(bot.statusCode, 503, 'No false success for honeypot when database unavailable');

    const origin = await app.inject({
      method: 'POST', url: '/api/v1/cowork/leads',
      headers: { origin: 'https://untrusted.example' }, payload: body,
    });
    assert.equal(origin.statusCode, 403);

    const noAdmin = await app.inject({ method: 'GET', url: '/api/v1/cowork/admin/leads' });
    assert.equal(noAdmin.statusCode, 503);
    // Forged forwarded IPs must not defeat the per-route abuse limit when
    // an explicit Coolify proxy allowlist has not been configured.
    const spamStatuses: number[] = [];
    for (let i = 0; i < 10; i++) {
      const response = await app.inject({
        method: 'POST', url: '/api/v1/cowork/leads',
        headers: { 'x-forwarded-for': `198.51.100.${i + 1}` }, payload: body,
      });
      spamStatuses.push(response.statusCode);
    }
    assert.ok(spamStatuses.includes(429), `Expected rate limit despite spoofed forwarded IPs: ${spamStatuses}`);
  } finally {
    await app.close();
  }
});
