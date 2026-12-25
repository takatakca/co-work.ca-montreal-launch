import { createRemoteJWKSet, jwtVerify, decodeProtectedHeader, decodeJwt, type JWTPayload, type JWTVerifyGetKey } from 'jose';
import { ApiError } from './errors.js';

export type SupabaseAuthConfig = {
  supabaseUrl: string;
  supabaseAnonKey: string;
  supabaseJwt: string;
  coworkAuthProjectRef: string;
};

export type SupabaseJwtVerifierOptions = {
  fetcher?: typeof fetch;
  jwksFactory?: (url: URL) => JWTVerifyGetKey;
};

/** jose errors that prove the token itself is bad. */
const TOKEN_FAULT_CODES = new Set([
  'ERR_JWS_SIGNATURE_VERIFICATION_FAILED',
  'ERR_JWS_INVALID',
  'ERR_JWT_INVALID',
  'ERR_JWT_EXPIRED',
  'ERR_JWT_CLAIM_VALIDATION_FAILED',
  'ERR_JOSE_ALG_NOT_ALLOWED',
  'ERR_JOSE_NOT_SUPPORTED',
]);

function issuerFor(config: SupabaseAuthConfig): string | null {
  if (!config.supabaseUrl || !config.coworkAuthProjectRef) return null;
  try {
    const base = new URL(config.supabaseUrl);
    if (
      base.protocol !== 'https:' ||
      base.hostname !== `${config.coworkAuthProjectRef}.supabase.co` ||
      base.port ||
      base.pathname !== '/' ||
      base.username ||
      base.password ||
      base.search ||
      base.hash
    ) return null;
    return `${base.origin}/auth/v1`;
  } catch {
    return null;
  }
}

function jwksUrlFor(config: SupabaseAuthConfig, issuer: string): URL | null {
  const configured = config.supabaseJwt.trim();
  const candidate = /^https?:\/\//i.test(configured)
    ? configured
    : `${issuer}/.well-known/jwks.json`;
  try {
    const url = new URL(candidate);
    const expectedOrigin = new URL(issuer).origin;
    if (
      url.protocol !== 'https:' ||
      url.origin !== expectedOrigin ||
      url.username ||
      url.password ||
      url.hash || url.search || url.pathname !== '/auth/v1/.well-known/jwks.json'
    ) return null;
    return url;
  } catch {
    return null;
  }
}

/**
 * Verify Supabase access tokens against the exact configured project.
 * Asymmetric tokens are locally checked with issuer/audience/algorithm pins.
 * The Auth /user endpoint remains the authoritative compatibility fallback
 * only for legacy HS256 tokens; asymmetric failures never fall back.
 */
export function createSupabaseJwtVerifier(
  config: SupabaseAuthConfig,
  options: SupabaseJwtVerifierOptions = {},
): (token: string) => Promise<JWTPayload> {
  const issuer = issuerFor(config);
  const explicitJwksUrl = /^https?:\/\//i.test(config.supabaseJwt.trim());
  const jwksUrl = issuer ? jwksUrlFor(config, issuer) : null;
  const fetcher = options.fetcher ?? fetch;
  const jwksFactory = options.jwksFactory ?? ((url: URL) => createRemoteJWKSet(url, {
    cacheMaxAge: 600_000,
    timeoutDuration: 5_000,
  }));
  let jwks: JWTVerifyGetKey | undefined;
  let cachedJwksUrl: string | undefined;

  return async (token: string): Promise<JWTPayload> => {
    if (!issuer || !config.supabaseAnonKey || (explicitJwksUrl && !jwksUrl)) {
      throw new ApiError(500, 'auth_not_configured', 'Supabase auth verification is not configured for the approved project');
    }

    let alg: string | undefined;
    try {
      alg = decodeProtectedHeader(token).alg;
      const claims = decodeJwt(token);
      if (!['HS256', 'ES256', 'RS256'].includes(alg ?? '') ||
          claims.iss !== issuer ||
          !(claims.aud === 'authenticated' || (Array.isArray(claims.aud) && claims.aud.includes('authenticated'))) ||
          typeof claims.exp !== 'number' || !Number.isFinite(claims.exp) ||
          claims.exp <= Date.now() / 1000 ||
          typeof claims.sub !== 'string' || !claims.sub) throw new Error('invalid claims');
    } catch {
      throw new ApiError(401, 'unauthorized', 'Invalid or expired session');
    }

    if (alg !== 'HS256' && jwksUrl) {
      if (!jwks || cachedJwksUrl !== jwksUrl.href) {
        jwks = jwksFactory(jwksUrl);
        cachedJwksUrl = jwksUrl.href;
      }
      try {
        const { payload } = await jwtVerify(token, jwks, {
          issuer,
          audience: 'authenticated',
          algorithms: ['ES256', 'RS256'],
          requiredClaims: ['exp', 'sub'],
        });
        return payload;
      } catch (error) {
        const code = (error as { code?: string })?.code ?? '';
        if (TOKEN_FAULT_CODES.has(code)) {
          throw new ApiError(401, 'unauthorized', 'Invalid or expired session');
        }
        // Anything else (key set unreachable, malformed or missing the kid) is
        // our outage, not the caller's session. Still fail closed.
        throw new ApiError(503, 'auth_unavailable', 'Supabase JWKS verification is unavailable');
      }
    }

    if (alg !== 'HS256') throw new ApiError(503, 'auth_unavailable', 'Supabase JWKS verification is unavailable');
    let response: Response;
    try {
      const init: RequestInit & { cache: 'no-store' } = {
        headers: {
          Authorization: `Bearer ${token}`,
          apikey: config.supabaseAnonKey,
          'cache-control': 'no-store',
        },
        signal: AbortSignal.timeout(5_000),
        redirect: 'manual',
        cache: 'no-store',
      };
      response = await fetcher(`${issuer}/user`, init);
    } catch {
      throw new ApiError(503, 'auth_unavailable', 'Supabase Auth verification is unavailable');
    }
    if (response.status === 429 || response.status >= 500) {
      throw new ApiError(503, 'auth_unavailable', 'Supabase Auth verification is unavailable');
    }
    if (!response.ok) throw new ApiError(401, 'unauthorized', 'Invalid or expired session');
    const user = (await response.json().catch(() => null)) as { id?: unknown; email?: unknown } | null;
    if (typeof user?.id !== 'string' || !user.id) throw new ApiError(401, 'unauthorized', 'Invalid or expired session');
    return {
      sub: user.id,
      ...(typeof user.email === 'string' ? { email: user.email } : {}),
    };
  };
}
