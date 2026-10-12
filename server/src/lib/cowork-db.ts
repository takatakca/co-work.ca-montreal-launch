/**
 * CO-WORK only: isolated TAKATAK V1 database connection.
 *
 * Never connect this client as postgres, service_role, supabase_admin or the
 * shared TAKATAK application owner. Provision a dedicated cowork_app_* login
 * with only the cowork_api role in the separate reviewed migration process.
 *
 * All queries run under a transaction with a tenant-bound RLS session value.
 * This module does NOT create schema, roles, projects or customer records.
 */
import { PrismaClient } from '@prisma/client';
import { env } from './env.js';
import { ApiError } from './errors.js';

export type CoworkConfig = { tenantId: string; authBaseUrl: string };

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

let client: PrismaClient | undefined;

export function coworkConfig(): CoworkConfig | null {
  const tenantId = env.coworkTenantId.trim();
  const projectRef = env.coworkAuthProjectRef.trim();
  const connection = env.coworkDatabaseUrl.trim();
  if (!uuid.test(tenantId) || !/^[a-z0-9]{15,30}$/.test(projectRef) || !connection) return null;
  try {
    const auth = new URL(env.supabaseUrl);
    const database = new URL(connection);
    if (auth.protocol !== 'https:' || auth.host !== `${projectRef}.supabase.co`) return null;
    if (!['postgres:', 'postgresql:'].includes(database.protocol)) return null;
    if (!/^cowork_app_[a-z0-9_]+$/i.test(decodeURIComponent(database.username))) return null;
    if (!database.password || !database.hostname) return null;
    return { tenantId, authBaseUrl: auth.origin };
  } catch {
    return null;
  }
}

export function requireCoworkConfig(): CoworkConfig {
  const config = coworkConfig();
  if (!config) throw new ApiError(503, 'cowork_not_configured', 'CO-WORK tenant integration is not ready');
  return config;
}

export function coworkDb(): PrismaClient {
  requireCoworkConfig();
  if (!client) {
    // A limited-privilege connection separate from existing Prisma models.
    client = new PrismaClient({
      datasources: { db: { url: env.coworkDatabaseUrl } },
      log: ['error'],
    });
  }
  return client;
}

export async function closeCoworkDb() {
  if (client) {
    await client.$disconnect();
    client = undefined;
  }
}
