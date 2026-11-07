/**
 * Verify a CO-WORK staff session against the configured TAKATAK V1 Auth
 * project's /auth/v1/user endpoint. A JWT signature alone is not sufficient:
 * its issuer, audience or signing key may belong to a different product.
 *
 * This avoids using the legacy global email allowlist, user_roles or
 * credential source when authorizing tenant-bound customer information.
 */
import type { FastifyRequest } from 'fastify';
import { ApiError } from './errors.js';
import { requireCoworkConfig } from './cowork-db.js';
import { env } from './env.js';

export type CoworkIdentity = { id: string };

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// Supabase access token length can vary by provider; bound input size to avoid
// accidentally forwarding an attacker-controlled giant Authorization value.
export async function requireCoworkIdentity(request: FastifyRequest): Promise<CoworkIdentity> {
  const { authBaseUrl } = requireCoworkConfig();
  const bearer = request.headers.authorization?.match(/^Bearer ([A-Za-z0-9._~-]+)$/i);
  const token = bearer?.[1];
  if (!token || token.length > 8192) {
    throw new ApiError(401, 'unauthorized', 'Missing or invalid bearer token');
  }
  if (!env.supabaseAnonKey) {
    throw new ApiError(503, 'cowork_auth_not_configured', 'CO-WORK identity verification is not ready');
  }

  let response: Response;
  try {
    response = await fetch(`${authBaseUrl}/auth/v1/user`, {
      method: 'GET',
      // A provider redirect must never relay CO-WORK's bearer token or
      // apikey to another host, even if a proxy or IdP is misconfigured.
      redirect: 'manual',
      headers: {
        // Node's fetch has no browser HTTP cache; proxies must also avoid
        // storing or reusing a response to this authorization check.
        'Cache-Control': 'no-store',
        Authorization: `Bearer ${token}`,
        apikey: env.supabaseAnonKey,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    // Do not permit staff access on a network error or by falling back to
    // a different project's local cache, JWT claims or global admin email.
    throw new ApiError(503, 'cowork_auth_unavailable', 'Identity verification temporarily unavailable');
  }
  if (!response.ok) {
    // Redirects and provider throttling are upstream availability failures,
    // NOT proof that a token is valid or an opportunity to fall back to a
    // different tenant's session. Only explicit provider 4xx can deny it.
    if (response.status >= 300 && response.status < 400 ||
        response.status === 429 || response.status >= 500) {
      throw new ApiError(503, 'cowork_auth_unavailable', 'Identity verification temporarily unavailable');
    }
    throw new ApiError(401, 'unauthorized', 'Invalid or expired session');
  }

  let user: unknown;
  try {
    user = await response.json();
  } catch {
    throw new ApiError(503, 'cowork_auth_unavailable', 'Invalid identity provider response');
  }
  if (!user || typeof user !== 'object' || !('id' in user) ||
      typeof user.id !== 'string' || !uuid.test(user.id)) {
    throw new ApiError(401, 'unauthorized', 'Invalid identity');
  }
  return { id: user.id };
}
