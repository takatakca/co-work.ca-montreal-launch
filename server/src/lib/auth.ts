// Verifies the Supabase access token supplied by the frontend and resolves roles
// from the database. Frontend metadata/claims are never trusted for authorization.
import type { FastifyRequest } from 'fastify';
import { createRemoteJWKSet, jwtVerify, type JWTPayload } from 'jose';
import { ApiError } from './errors.js';
import { env } from './env.js';
import { prisma } from './prisma.js';

export type AuthUser = { id: string; email: string; claims: JWTPayload };

let jwks: ReturnType<typeof createRemoteJWKSet> | undefined;

function jwksUrl(): string | null {
  const v = env.supabaseJwt;
  if (v.startsWith('http')) return v;
  if (env.supabaseUrl) return `${env.supabaseUrl.replace(/\/$/, '')}/auth/v1/.well-known/jwks.json`;
  return null;
}

function bearer(request: FastifyRequest): string {
  const header = request.headers.authorization ?? '';
  const [scheme, token] = header.split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token) {
    throw new ApiError(401, 'unauthorized', 'Missing bearer token');
  }
  return token;
}

async function verifyToken(token: string): Promise<JWTPayload> {
  const url = jwksUrl();
  if (url) {
    if (!jwks) jwks = createRemoteJWKSet(new URL(url));
    try {
      const { payload } = await jwtVerify(token, jwks);
      return payload;
    } catch {
      // Fall through to the Auth API check below (covers HS256-signed legacy tokens).
    }
  }

  if (!env.supabaseUrl || !env.supabaseAnonKey) {
    throw new ApiError(500, 'auth_not_configured', 'Supabase auth verification is not configured');
  }
  const res = await fetch(`${env.supabaseUrl.replace(/\/$/, '')}/auth/v1/user`, {
    headers: { Authorization: `Bearer ${token}`, apikey: env.supabaseAnonKey },
  });
  if (!res.ok) throw new ApiError(401, 'unauthorized', 'Invalid or expired session');
  const user = (await res.json()) as { id: string; email?: string };
  return { sub: user.id, email: user.email } as JWTPayload;
}

export async function requireUser(request: FastifyRequest): Promise<AuthUser> {
  const claims = await verifyToken(bearer(request));
  const id = String(claims.sub ?? '');
  if (!id) throw new ApiError(401, 'unauthorized', 'Invalid session');
  return { id, email: String(claims['email'] ?? ''), claims };
}

export async function requireStaff(request: FastifyRequest): Promise<AuthUser> {
  const user = await requireUser(request);

  if (user.email && env.adminEmails.includes(user.email.toLowerCase())) return user;

  const profile = await prisma.userProfile.findUnique({
    where: { supabaseUserId: user.id },
    include: { roles: true },
  });
  const ok = profile?.roles.some((r) => r.role === 'admin' || r.role === 'staff');
  if (!ok) throw new ApiError(403, 'forbidden', 'Admin or staff access required');
  return user;
}

export async function optionalUser(request: FastifyRequest): Promise<AuthUser | null> {
  try {
    return await requireUser(request);
  } catch {
    return null;
  }
}
