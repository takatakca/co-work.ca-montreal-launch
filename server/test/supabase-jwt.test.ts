import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createLocalJWKSet, errors, exportJWK, generateKeyPair, SignJWT, type JWK } from 'jose';
import { createSupabaseJwtVerifier, type SupabaseAuthConfig } from '../src/lib/supabase-jwt.ts';

const PROJECT_REF = 'pcjfahhlozsseqqevimi';
const BASE = `https://${PROJECT_REF}.supabase.co`;
const ISSUER = `${BASE}/auth/v1`;
const USER_ID = '11111111-1111-4111-8111-111111111111';
const CONFIG: SupabaseAuthConfig = {
  supabaseUrl: BASE,
  supabaseAnonKey: 'ci-public-anon-key',
  supabaseJwt: '',
  coworkAuthProjectRef: PROJECT_REF,
};

async function es256Token(privateKey: Parameters<SignJWT['sign']>[0], opts: { issuer?: string; audience?: string; kid?: string } = {}) {
  return new SignJWT({ role: 'authenticated' })
    .setProtectedHeader({ alg: 'ES256', kid: opts.kid ?? 'auth-kid-1' })
    .setIssuer(opts.issuer ?? ISSUER)
    .setAudience(opts.audience ?? 'authenticated')
    .setSubject(USER_ID)
    .setIssuedAt()
    .setExpirationTime('5m')
    .sign(privateKey);
}

test('CO-WORK verifier pins project ref, issuer, audience and allowed asymmetric algorithms', async () => {
  const { privateKey, publicKey } = await generateKeyPair('ES256');
  const jwk: JWK = { ...(await exportJWK(publicKey)), kid: 'auth-kid-1', alg: 'ES256', use: 'sig' };
  const requests: string[] = [];
  const verifier = createSupabaseJwtVerifier(CONFIG, {
    jwksFactory: (url) => {
      assert.equal(url.href, `${ISSUER}/.well-known/jwks.json`);
      return createLocalJWKSet({ keys: [jwk] });
    },
    fetcher: async (input) => {
      requests.push(String(input));
      return Response.json({ message: 'Invalid JWT' }, { status: 401 });
    },
  });

  const valid = await verifier(await es256Token(privateKey));
  assert.equal(valid.sub, USER_ID);
  assert.deepEqual(requests, [], 'valid local JWT must not need Auth API fallback');

  await assert.rejects(
    verifier(await es256Token(privateKey, { issuer: 'https://attacker.example/auth/v1' })),
    (error: unknown) => (error as { code?: string }).code === 'unauthorized',
  );
  await assert.rejects(
    verifier(await es256Token(privateKey, { audience: 'other-project' })),
    (error: unknown) => (error as { code?: string }).code === 'unauthorized',
  );
  assert.deepEqual(requests, [], 'invalid asymmetric tokens must never fall back to Auth API');
});

test('unknown asymmetric KID fails closed without Auth API fallback', async () => {
  const { privateKey, publicKey } = await generateKeyPair('ES256');
  const jwk: JWK = { ...(await exportJWK(publicKey)), kid: 'auth-kid-1', alg: 'ES256', use: 'sig' };
  let fallbackCalls = 0;
  const verifier = createSupabaseJwtVerifier(CONFIG, {
    jwksFactory: () => createLocalJWKSet({ keys: [jwk] }),
    fetcher: async () => {
      fallbackCalls++;
      return Response.json({ msg: 'Invalid JWT' }, { status: 401 });
    },
  });
  await assert.rejects(
    verifier(await es256Token(privateKey, { kid: 'unknown-kid' })),
    (error: unknown) => (error as { code?: string }).code === 'auth_unavailable',
  );
  assert.equal(fallbackCalls, 0);
});

test('JWKS outage answers 503, never 401 and never the Auth API fallback', async () => {
  const { privateKey } = await generateKeyPair('ES256');
  const token = await es256Token(privateKey);
  let fallbackCalls = 0;
  const outages = [
    new errors.JOSEError('Expected 200 OK from the JSON Web Key Set HTTP response'),
    new errors.JWKSInvalid('JSON Web Key Set malformed'),
    new errors.JWKSTimeout(),
    Object.assign(new Error('socket hang up'), { code: 'ECONNRESET' }),
    new TypeError('fetch failed'),
  ];
  for (const outage of outages) {
    const verifier = createSupabaseJwtVerifier(CONFIG, {
      jwksFactory: () => async () => { throw outage; },
      fetcher: async () => { fallbackCalls++; return Response.json({ id: USER_ID }); },
    });
    await assert.rejects(verifier(token), { statusCode: 503, code: 'auth_unavailable' });
  }
  assert.equal(fallbackCalls, 0);
});

test('a bad signature on an asymmetric token stays 401 without fallback', async () => {
  const signer = await generateKeyPair('ES256');
  const other = await generateKeyPair('ES256');
  const jwk: JWK = { ...(await exportJWK(other.publicKey)), kid: 'auth-kid-1', alg: 'ES256', use: 'sig' };
  let fallbackCalls = 0;
  const verifier = createSupabaseJwtVerifier(CONFIG, {
    jwksFactory: () => createLocalJWKSet({ keys: [jwk] }),
    fetcher: async () => { fallbackCalls++; return Response.json({ id: USER_ID }); },
  });
  await assert.rejects(verifier(await es256Token(signer.privateKey)), { statusCode: 401, code: 'unauthorized' });
  assert.equal(fallbackCalls, 0);
});

test('legacy HS256 compatibility uses only the exact project /user endpoint with redirects disabled', async () => {
  const { publicKey } = await generateKeyPair('ES256');
  const jwk: JWK = { ...(await exportJWK(publicKey)), kid: 'asymmetric-only-kid', alg: 'ES256', use: 'sig' };
  const secret = new TextEncoder().encode('test-only-synthetic-hs256-secret-0123456789');
  const token = await new SignJWT({ role: 'authenticated' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuer(ISSUER)
    .setAudience('authenticated')
    .setSubject(USER_ID)
    .setIssuedAt()
    .setExpirationTime('5m')
    .sign(secret);
  let called = false;
  let upstreamStatus = 200;
  const verifier = createSupabaseJwtVerifier(CONFIG, {
    jwksFactory: () => createLocalJWKSet({ keys: [jwk] }),
    fetcher: async (input, init) => {
      called = true;
      assert.equal(String(input), `${ISSUER}/user`);
      assert.equal(init?.redirect, 'manual');
      assert.equal(init?.cache, 'no-store');
      const headers = new Headers(init?.headers);
      assert.equal(headers.get('apikey'), CONFIG.supabaseAnonKey);
      assert.equal(headers.get('cache-control'), 'no-store');
      assert.equal(headers.get('authorization'), `Bearer ${token}`);
      const body = upstreamStatus === 200
        ? { id: USER_ID, email: 'test@example.invalid' }
        : { message: 'Fixture Auth failure' };
      return Response.json(body, { status: upstreamStatus });
    },
  });
  const claims = await verifier(token);
  assert.equal(called, true);
  assert.equal(claims.sub, USER_ID);
  assert.equal(claims.email, 'test@example.invalid');

  for (upstreamStatus of [429, 500, 503]) {
    await assert.rejects(verifier(token), { statusCode: 503, code: 'auth_unavailable' });
  }
  upstreamStatus = 401;
  await assert.rejects(verifier(token), { statusCode: 401, code: 'unauthorized' });
});

test('rejects a Supabase URL whose host does not match the explicit project ref', async () => {
  let calls = 0;
  const verifier = createSupabaseJwtVerifier({
    ...CONFIG,
    supabaseUrl: 'https://other-project.supabase.co',
  }, {
    fetcher: async () => { calls++; return Response.json({ id: USER_ID }); },
  });
  await assert.rejects(
    verifier('not-even-a-jwt'),
    (error: unknown) => (error as { code?: string }).code === 'auth_not_configured',
  );
  assert.equal(calls, 0);
});

test('rejects an explicit cross-origin JWKS URL instead of trusting it', async () => {
  let calls = 0;
  const verifier = createSupabaseJwtVerifier({
    ...CONFIG,
    supabaseJwt: 'https://attacker.example/jwks.json',
  }, {
    fetcher: async () => { calls++; return Response.json({ msg: 'Invalid JWT' }, { status: 401 }); },
  });
  await assert.rejects(
    verifier('not-even-a-jwt'),
    (error: unknown) => (error as { code?: string }).code === 'auth_not_configured',
  );
  assert.equal(calls, 0);
});
