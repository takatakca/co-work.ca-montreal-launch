// Verifies the Supabase access token supplied by the frontend and resolves roles
// from the database. Frontend metadata/claims are never trusted for authorization.
import type { FastifyRequest } from 'fastify';
import type { JWTPayload } from 'jose';
import { ApiError } from './errors.js';
import { env } from './env.js';
import { prisma } from './prisma.js';
import { createSupabaseJwtVerifier } from './supabase-jwt.js';

export type AuthUser = { id: string; email: string; claims: JWTPayload };

const verifySupabaseToken = createSupabaseJwtVerifier({
  supabaseUrl: env.supabaseUrl,
  supabaseAnonKey: env.supabaseAnonKey,
  supabaseJwt: env.supabaseJwt,
  coworkAuthProjectRef: env.coworkAuthProjectRef,
});

function bearer(request: FastifyRequest): string {
  const header = request.headers.authorization ?? '';
  const [scheme, token] = header.split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token) {
    throw new ApiError(401, 'unauthorized', 'Missing bearer token');
  }
  return token;
}

async function verifyToken(token: string): Promise<JWTPayload> {
  return verifySupabaseToken(token);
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
