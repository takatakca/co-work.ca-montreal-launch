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
process.env.SUPABASE_ANON_KEY = 'ci-public-anon-key';
// Supplied only by CI for the local disposable database.
assert.match(process.env.COWORK_DATABASE_URL ?? '', /cowork_app_test/);

const { buildServer } = await import('../src/server.ts');
const { closeCoworkDb } = await import('../src/lib/cowork-db.ts');
const { PrismaClient } = await import('@prisma/client');

test('restricted CO-WORK API persists and idempotently retries one synthetic inquiry', async () => {
  const app = await buildServer();
  await app.ready();
  try {
    const readiness = await app.inject({ method: 'GET', url: '/readyz' });
    assert.equal(readiness.statusCode, 200, readiness.body);
    assert.deepEqual(readiness.json(), { ok: true, ready: true, scope: 'database_and_tenant_mapping_only', authE2E: false });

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

    const privateLead = await app.inject({
      method: 'POST',
      url: '/api/v1/cowork/leads',
      headers: { origin: 'http://localhost:8080', 'x-request-id': randomUUID() },
      payload: { ...request, email: 'private-inquiry@example.invalid', requestKind: 'privacy' },
    });
    assert.equal(privateLead.statusCode, 201, privateLead.body);

    const accessibilityLead = await app.inject({
      method: 'POST',
      url: '/api/v1/cowork/leads',
      headers: { origin: 'http://localhost:8080', 'x-request-id': randomUUID() },
      payload: { ...request, email: 'accessible-inquiry@example.invalid', requestKind: 'accessibility' },
    });
    assert.equal(accessibilityLead.statusCode, 201, accessibilityLead.body);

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

    // Identity trust is explicitly anchored to TAKATAK V1's Auth API.
    // The mocked provider below simulates verification of tokens by the
    // actual configured Supabase project, never a caller-provided project.
    const originalFetch = globalThis.fetch;
    let verifiedAgainstExpectedProvider = false;
    globalThis.fetch = async (input, init) => {
      assert.equal(String(input), 'https://pcjfahhlozsseqqevimi.supabase.co/auth/v1/user');
      const headers = new Headers(init?.headers);
      // The fetch must never follow provider redirects with a privileged
      // bearer token or anon key to an unrelated origin.
      assert.equal(init?.redirect, 'manual');
      assert.equal(headers.get('cache-control'), 'no-store');
      assert.equal(headers.get('apikey'), 'ci-public-anon-key');
      verifiedAgainstExpectedProvider = true;
      switch (headers.get('authorization')) {
        case 'Bearer synthetic-staff-A':
          return Response.json({ id: '11111111-1111-4111-8111-111111111111' });
        case 'Bearer synthetic-staff-B':
          return Response.json({ id: '22222222-2222-4222-8222-222222222222' });
        case 'Bearer synthetic-staff-A-nonadmin':
          return Response.json({ id: '44444444-4444-4444-8444-444444444444' });
        case 'Bearer synthetic-unentitled':
          return Response.json({ id: '33333333-3333-4333-8333-333333333333' });
        case 'Bearer synthetic-auth-outage':
          throw new Error('Simulated identity outage');
        case 'Bearer synthetic-auth-redirect':
          return Response.redirect('https://untrusted.example/identity', 302);
        case 'Bearer synthetic-auth-throttled':
          return Response.json({ message: 'Slow down' }, { status: 429 });
        default:
          return Response.json({ msg: 'Invalid JWT' }, { status: 401 });
      }
    };
    try {
      const accessAdmin = await app.inject({
        method: 'GET', url: '/api/v1/cowork/me/access',
        headers: { authorization: 'Bearer synthetic-staff-A' },
      });
      assert.equal(accessAdmin.statusCode, 200, accessAdmin.body);
      assert.deepEqual(accessAdmin.json(), { authorized: true, role: 'admin' });
      assert.equal(accessAdmin.headers['cache-control'], 'no-store');

      const accessStaff = await app.inject({
        method: 'GET', url: '/api/v1/cowork/me/access',
        headers: { authorization: 'Bearer synthetic-staff-A-nonadmin' },
      });
      assert.equal(accessStaff.statusCode, 200, accessStaff.body);
      assert.deepEqual(accessStaff.json(), { authorized: true, role: 'staff' });

      for (const denied of ['synthetic-staff-B', 'synthetic-unentitled']) {
        const result = await app.inject({
          method: 'GET', url: '/api/v1/cowork/me/access',
          headers: { authorization: `Bearer ${denied}` },
        });
        assert.equal(result.statusCode, 403, result.body);
      }
      const unsigned = await app.inject({ method: 'GET', url: '/api/v1/cowork/me/access' });
      assert.equal(unsigned.statusCode, 401);

      const admin = await app.inject({
        method: 'GET', url: '/api/v1/cowork/admin/leads',
        headers: { authorization: 'Bearer synthetic-staff-A' },
      });
      assert.equal(admin.statusCode, 200, admin.body);
      assert.equal(verifiedAgainstExpectedProvider, true);
      assert.ok(admin.json().items.some((lead: { email: string }) => lead.email === request.email));
      assert.ok(admin.json().items.every((lead: { email: string }) => lead.email !== 'b@example.invalid'));
      assert.ok(admin.json().items.some((lead: { request_kind: string }) => lead.request_kind === 'privacy'));
      assert.ok(admin.json().items.some((lead: { request_kind: string }) => lead.request_kind === 'accessibility'));

      const ordinaryStaff = await app.inject({
        method: 'GET', url: '/api/v1/cowork/admin/leads',
        headers: { authorization: 'Bearer synthetic-staff-A-nonadmin' },
      });
      assert.equal(ordinaryStaff.statusCode, 200, ordinaryStaff.body);
      assert.ok(ordinaryStaff.json().items.length > 0);
      assert.ok(ordinaryStaff.json().items.every(
        (lead: { request_kind: string }) => !['privacy', 'accessibility'].includes(lead.request_kind)
      ));


      for (const deniedToken of ['synthetic-staff-B', 'synthetic-unentitled']) {
        const forbidden = await app.inject({
          method: 'GET', url: '/api/v1/cowork/admin/leads',
          headers: { authorization: `Bearer ${deniedToken}` },
        });
        assert.equal(forbidden.statusCode, 403, forbidden.body);
      }
      const rejectedToken = await app.inject({
        method: 'GET', url: '/api/v1/cowork/admin/leads',
        headers: { authorization: 'Bearer synthetic-foreign-project' },
      });
      assert.equal(rejectedToken.statusCode, 401);

      const authDown = await app.inject({
        method: 'GET', url: '/api/v1/cowork/admin/leads',
        headers: { authorization: 'Bearer synthetic-auth-outage' },
      });
      assert.equal(authDown.statusCode, 503);

      for (const upstreamCase of ['synthetic-auth-redirect', 'synthetic-auth-throttled']) {
        const unverified = await app.inject({
          method: 'GET', url: '/api/v1/cowork/admin/leads',
          headers: { authorization: `Bearer ${upstreamCase}` },
        });
        assert.equal(unverified.statusCode, 503, upstreamCase);
        assert.equal(unverified.json().error.code, 'cowork_auth_unavailable');
        assert.ok(!unverified.body.includes('untrusted.example'));
      }

      const updateOwn = await app.inject({
        method: 'PATCH',
        url: `/api/v1/cowork/admin/leads/${saved.json().id}/status`,
        headers: { authorization: 'Bearer synthetic-staff-A', origin: 'http://localhost:8080' },
        payload: { status: 'contacted' },
      });
      assert.equal(updateOwn.statusCode, 200, updateOwn.body);
      assert.equal(updateOwn.json().status, 'contacted');

      const nonadminPrivacyEdit = await app.inject({
        method: 'PATCH',
        url: `/api/v1/cowork/admin/leads/${privateLead.json().id}/status`,
        headers: { authorization: 'Bearer synthetic-staff-A-nonadmin', origin: 'http://localhost:8080' },
        payload: { status: 'contacted' },
      });
      assert.equal(nonadminPrivacyEdit.statusCode, 404, nonadminPrivacyEdit.body);

      const adminPrivacyEdit = await app.inject({
        method: 'PATCH',
        url: `/api/v1/cowork/admin/leads/${privateLead.json().id}/status`,
        headers: { authorization: 'Bearer synthetic-staff-A', origin: 'http://localhost:8080' },
        payload: { status: 'contacted' },
      });
      assert.equal(adminPrivacyEdit.statusCode, 200, adminPrivacyEdit.body);

      const updateOtherTenant = await app.inject({
        method: 'PATCH',
        url: '/api/v1/cowork/admin/leads/bbbbbbbb-0000-4000-8000-000000000022/status',
        headers: { authorization: 'Bearer synthetic-staff-A', origin: 'http://localhost:8080' },
        payload: { status: 'contacted' },
      });
      assert.equal(updateOtherTenant.statusCode, 404);
    } finally {
      globalThis.fetch = originalFetch;
    }

    // A stolen restricted login must not switch tenants by forging the
    // transaction-local app.cowork_tenant_id value or query another tenant.
    const isolatedDb = new PrismaClient({
      datasources: { db: { url: process.env.COWORK_DATABASE_URL! } },
    });
    try {
      const result = await isolatedDb.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT set_config('app.cowork_tenant_id',
          ${'bbbbbbbb-0000-4000-8000-000000000002'}, true)`;
        const rows = await tx.$queryRaw<Array<{ count: bigint }>>`
          SELECT count(*)::bigint AS count FROM cowork.workspace_leads
          WHERE tenant_id = ${'bbbbbbbb-0000-4000-8000-000000000002'}::uuid
        `;
        return rows[0]?.count ?? -1n;
      });
      assert.equal(result, 0n, 'forged tenant GUC must never read tenant B');

      await assert.rejects(
        isolatedDb.$transaction(async (tx) => {
          await tx.$queryRaw`SELECT set_config('app.cowork_tenant_id',
            ${'bbbbbbbb-0000-4000-8000-000000000002'}, true)`;
          await tx.$executeRaw`
            INSERT INTO cowork.workspace_leads(
              tenant_id,first_name,last_name,email,payload_hash
            ) VALUES (
              ${'bbbbbbbb-0000-4000-8000-000000000002'}::uuid,
              'Synthetic','Forgery','forgery@example.invalid', ${'e'.repeat(64)}
            )`;
        }),
        /row-level security policy|permission denied/i,
        'forged tenant GUC must never permit tenant B insertion',
      );
    } finally {
      await isolatedDb.$disconnect();
    }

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
