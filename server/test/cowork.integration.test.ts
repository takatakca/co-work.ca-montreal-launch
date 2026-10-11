// Disposable Postgres integration test. CI supplies a local PostgreSQL 17
// database and a restricted cowork_app_test login, NEVER real Supabase.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';

process.env.VITEST = '1';
process.env.COWORK_API_ONLY = 'true';
process.env.COWORK_AUTH_PROJECT_REF = 'pcjfahhlozsseqqevimi';
process.env.SUPABASE_URL = 'https://pcjfahhlozsseqqevimi.supabase.co';
process.env.COWORK_TENANT_ID = 'aaaaaaaa-0000-4000-8000-000000000001';
// Supplied only by CI for the local disposable database.
assert.match(process.env.COWORK_DATABASE_URL ?? '', /cowork_app_test/);

const { buildServer } = await import('../src/server.ts');
const { closeCoworkDb } = await import('../src/lib/cowork-db.ts');

test('restricted CO-WORK API persists and idempotently retries one synthetic inquiry', async () => {
  const app = await buildServer();
  await app.ready();
  try {
    const requestId = randomUUID();
    const request = {
      firstName: 'Synthetic',
      lastName: 'Integration',
      email: 'qa@example.invalid',
      language: 'en',
      requestKind: 'workspace',
      sourcePage: '/ci-test',
      consent: true,
    };
    const params = {
      method: 'POST' as const,
      url: '/api/v1/cowork/leads',
      headers: { origin: 'http://localhost:8080', 'x-request-id': requestId },
    };

    const saved = await app.inject({ ...params, payload: request });
    assert.equal(saved.statusCode, 201, saved.body);
    assert.equal(saved.json().ok, true);
    assert.equal(saved.json().duplicate, false);
    assert.match(saved.json().id, /^[0-9a-f-]{36}$/i);

    const replay = await app.inject({ ...params, payload: request });
    assert.equal(replay.statusCode, 200, replay.body);
    assert.equal(replay.json().duplicate, true);
    assert.equal(replay.json().id, saved.json().id);

    const conflict = await app.inject({
      ...params, payload: { ...request, email: 'changed@example.invalid' },
    });
    assert.equal(conflict.statusCode, 409, conflict.body);

    const missingConsent = await app.inject({
      method: 'POST',
      url: '/api/v1/cowork/leads',
      headers: { origin: 'http://localhost:8080' },
      payload: { ...request, consent: false },
    });
    assert.equal(missingConsent.statusCode, 422);

    const unauthenticatedAdmin = await app.inject({
      method: 'GET', url: '/api/v1/cowork/admin/leads',
    });
    assert.equal(unauthenticatedAdmin.statusCode, 401);

    const badOrigin = await app.inject({
      method: 'POST', url: '/api/v1/cowork/leads',
      headers: { origin: 'https://evil.example' }, payload: request,
    });
    assert.equal(badOrigin.statusCode, 403);
  } finally {
    await app.close();
    await closeCoworkDb();
  }
});
