/**
 * CO-WORK public inquiries and staff leads, isolated from the old Prisma
 * schema and all TAKATAK product tables. Not live until approved cowork schema,
 * dedicated DB login, provider and tenant settings are all configured.
 */
import { createHash, randomUUID } from 'node:crypto';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { Prisma, type PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { requireCoworkIdentity } from '../lib/cowork-auth.js';
import { ApiError } from '../lib/errors.js';
import { enqueue, processOne } from '../lib/cowork-outbox.js';
import { coworkSmtpConfigured, sendNotification } from '../lib/cowork-notify.js';
import { env, allowedOrigins } from '../lib/env.js';
import { coworkConfig, coworkDb, requireCoworkConfig } from '../lib/cowork-db.js';

type DbTx = Prisma.TransactionClient;
const uuid = z.string().uuid();
const leadStatus = z.enum(['new', 'contacted', 'qualified', 'closed', 'spam']);
const leadInput = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(320),
  phone: z.string().trim().max(60).optional().nullable(),
  company: z.string().trim().max(150).optional().nullable(),
  teamSize: z.string().trim().max(60).optional().nullable(),
  workspaceInterest: z.string().trim().max(150).optional().nullable(),
  preferredNeighborhood: z.string().trim().max(150).optional().nullable(),
  message: z.string().trim().max(4000).optional().nullable(),
  sourcePage: z.string().trim().max(300).optional().nullable(),
  language: z.enum(['en', 'fr']).default('en'),
  requestKind: z.enum(['workspace', 'general', 'operator', 'privacy', 'accessibility']).default('workspace'),
  consent: z.literal(true),
  website: z.string().max(100).optional(),
}).strict();

function checkOrigin(request: FastifyRequest) {
  const origin = request.headers.origin;
  if (origin && !allowedOrigins().includes(origin)) {
    throw new ApiError(403, 'origin_not_allowed', 'Origin not allowed');
  }
}

function parseInput<T extends z.ZodTypeAny>(schema: T, input: unknown): z.infer<T> {
  const result = schema.safeParse(input);
  if (!result.success) throw new ApiError(422, 'invalid_request', 'Invalid form data');
  return result.data;
}

// Runs on one restricted-role connection with a transaction-local tenant
// scope; a pooled connection never retains context for the next request.
async function inTenant<T>(callback: (tx: DbTx, tenantId: string) => Promise<T>): Promise<T> {
  const { tenantId } = requireCoworkConfig();
  const client: PrismaClient = coworkDb();
  return client.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT set_config('app.cowork_tenant_id', ${tenantId}, true)`;
    return callback(tx, tenantId);
  }, { timeout: 8000, maxWait: 3000 });
}

async function requireCoworkStaff(request: FastifyRequest) {
  requireCoworkConfig();
  const identity = await requireCoworkIdentity(request); // validated by exact TAKATAK V1 Auth API
  const access = await inTenant((tx, tenantId) => tx.$queryRaw<Array<{ role: string }>>`
    SELECT role FROM cowork.staff_memberships
    WHERE tenant_id = ${tenantId}::uuid AND user_id = ${identity.id}::uuid LIMIT 1
  `);
  const role = access[0]?.role;
  if (role !== 'admin' && role !== 'staff') {
    throw new ApiError(403, 'cowork_access_denied', 'CO-WORK membership required');
  }
  return { ...identity, role };
}

export async function coworkRoutes(app: FastifyInstance) {
  // Explicit opt-in only after the reviewed outbox migration is applied.
  const durable = process.env['COWORK_SMTP_OUTBOX_ENABLED'] === 'true';
  if (durable) {
    let busy = false;
    let active: Promise<void> | undefined;
    const timer = setInterval(() => {
      const config = coworkConfig();
      if (busy || !config || !coworkSmtpConfigured(config.tenantId)) return;
      busy = true;
      active = (async () => {
        try {
          const { tenantId } = requireCoworkConfig();
          const outcome = await processOne(tenantId, fn => inTenant((tx) => fn(tx)));
          if (outcome === 'stale_lease' || outcome === 'dead') app.log.warn({ outcome }, 'CO-WORK outbox requires attention');
        } catch { app.log.warn('CO-WORK outbox processing failed'); }
        finally { busy = false; }
      })();
    }, 15000);
    timer.unref();
    app.addHook('onClose', async () => { clearInterval(timer); await active; });
  }
  // Configuration status alone is not proof the DB, migrations, or Auth E2E work.
  app.get('/api/v1/cowork/status', async (request, reply) => {
    reply.header('Cache-Control', 'no-store');
    return { configured: Boolean(coworkConfig()), ready: false, status: 'unverified' };
  });

  // Operator readiness: requires the restricted DB login to see its own
  // owner-bound tenant through RLS. Never mistake it for user/Auth/form E2E.
  app.get('/readyz', async (_request, reply) => {
    reply.header('Cache-Control', 'no-store');
    if (!coworkConfig() || !env.supabaseAnonKey) {
      return reply.code(503).send({ ok: false, ready: false, reason: 'not_configured' });
    }
    try {
      const mapped = await inTenant(async (tx, tenantId) => {
        const rows = await tx.$queryRaw<Array<{ id: string }>>`
          SELECT id::text AS id FROM cowork.tenants WHERE id = ${tenantId}::uuid LIMIT 1
        `;
        return rows.length === 1;
      });
      if (!mapped) {
        return reply.code(503).send({ ok: false, ready: false, reason: 'tenant_mapping_unverified' });
      }
      return { ok: true, ready: true, scope: 'database_and_tenant_mapping_only', authE2E: false };
    } catch {
      // Deliberately suppress SQL, DNS and credential information.
      return reply.code(503).send({ ok: false, ready: false, reason: 'database_unavailable' });
    }
  });

  app.post('/api/v1/cowork/leads', {
    config: { rateLimit: { max: 8, timeWindow: '1 minute' } },
    bodyLimit: 20_000,
  }, async (request, reply) => {
    checkOrigin(request);
    // Fail closed before accepting even a honeypot when no real DB is configured.
    requireCoworkConfig();
    const parsed = parseInput(leadInput, request.body);
    if (parsed.website) return reply.code(202).send({ ok: true }); // bot trap; no insert

    const requestIdHeader = request.headers['x-request-id'];
    const requestId = typeof requestIdHeader === 'string' ? requestIdHeader : randomUUID();
    if (!uuid.safeParse(requestId).success) {
      throw new ApiError(422, 'invalid_request_id', 'Invalid request ID');
    }

    const normalized = {
      firstName: parsed.firstName, lastName: parsed.lastName,
      email: parsed.email.toLowerCase(), phone: parsed.phone ?? null,
      company: parsed.company ?? null, teamSize: parsed.teamSize ?? null,
      interest: parsed.workspaceInterest ?? null,
      neighborhood: parsed.preferredNeighborhood ?? null,
      message: parsed.message ?? null, source: parsed.sourcePage ?? null,
      language: parsed.language, kind: parsed.requestKind,
    };
    const payloadHash = createHash('sha256').update(JSON.stringify(normalized)).digest('hex');

    const result = await inTenant(async (tx, tenantId) => {
      const inserted = await tx.$queryRaw<Array<{ id: string }>>`
        INSERT INTO cowork.workspace_leads (
          tenant_id, first_name, last_name, email, phone, company, team_size,
          workspace_interest, preferred_neighborhood, message, source_path,
          language, request_kind, source_request_id, payload_hash
        ) VALUES (
          ${tenantId}::uuid, ${normalized.firstName}, ${normalized.lastName},
          ${normalized.email}, ${normalized.phone}, ${normalized.company},
          ${normalized.teamSize}, ${normalized.interest}, ${normalized.neighborhood},
          ${normalized.message}, ${normalized.source}, ${normalized.language},
          ${normalized.kind}, ${requestId}::uuid, ${payloadHash}
        ) ON CONFLICT (source_request_id) DO NOTHING RETURNING id
      `;
      if (inserted[0]) {
        if (durable) await enqueue(tx, tenantId, inserted[0].id);
        return { ok: true, id: inserted[0].id, duplicate: false };
      }
      const existing = await tx.$queryRaw<Array<{ id: string; payload_hash: string }>>`
        SELECT id, payload_hash FROM cowork.workspace_leads
        WHERE tenant_id = ${tenantId}::uuid AND source_request_id = ${requestId}::uuid
        LIMIT 1
      `;
      if (!existing[0]) throw new ApiError(409, 'duplicate_request', 'Request ID conflict');
      if (existing[0].payload_hash !== payloadHash) {
        throw new ApiError(409, 'duplicate_request', 'Request ID already used');
      }
      return { ok: true, id: existing[0].id, duplicate: true };
    });

    reply.header('Cache-Control', 'no-store');
    // Only after committed insertion; never notify on replay or expose personal data.
    const response = reply.code(result.duplicate ? 200 : 201).send(result);
    if (!durable) void sendNotification(requireCoworkConfig().tenantId, result.duplicate).then(status => {
      if (status === 'failed') request.log.warn('CO-WORK SMTP notification failed');
    });
    return response;
  });

  // Dedicated role check for the browser UI. Never trust an email allowlist,
  // legacy public.user_roles, or a caller-supplied tenant/user identifier.
  // Require TAKATAK V1 identity and a scoped CO-WORK membership on the server.
  app.get('/api/v1/cowork/me/access', async (request, reply) => {
    const staff = await requireCoworkStaff(request);
    reply.header('Cache-Control', 'no-store');
    return { authorized: true, role: staff.role };
  });

  app.get('/api/v1/cowork/admin/leads', async (request, reply) => {
    const staff = await requireCoworkStaff(request);
    // Privacy and accessibility requests require CO-WORK admin entitlement;
    // generic staff may handle ordinary workspace and general inquiries.
    const mayReadSensitive = staff.role === 'admin';
    const query = parseInput(z.object({
      limit: z.coerce.number().int().min(1).max(100).default(50),
    }), request.query ?? {});
    const rows = await inTenant((tx, tenantId) => tx.$queryRaw<Array<Record<string, unknown>>>`
      SELECT id, created_at, first_name, last_name, email, phone, company,
             team_size, workspace_interest, preferred_neighborhood, message,
             source_path, language, request_kind, status
      FROM cowork.workspace_leads
      WHERE tenant_id = ${tenantId}::uuid
        AND (request_kind NOT IN ('privacy','accessibility') OR ${mayReadSensitive})
      ORDER BY created_at DESC LIMIT ${query.limit}
    `);
    reply.header('Cache-Control', 'no-store');
    return { items: rows };
  });

  app.patch('/api/v1/cowork/admin/leads/:id/status', async (request, reply) => {
    checkOrigin(request);
    const staff = await requireCoworkStaff(request);
    const mayChangeSensitive = staff.role === 'admin';
    const params = parseInput(z.object({ id: uuid }), request.params);
    const body = parseInput(z.object({ status: leadStatus }).strict(), request.body);
    const rows = await inTenant((tx, tenantId) => tx.$queryRaw<Array<{ id: string; status: string }>>`
      UPDATE cowork.workspace_leads SET status = ${body.status}, updated_at = now()
      WHERE id = ${params.id}::uuid AND tenant_id = ${tenantId}::uuid
        AND (request_kind NOT IN ('privacy','accessibility') OR ${mayChangeSensitive})
      RETURNING id, status
    `);
    if (!rows[0]) throw new ApiError(404, 'not_found', 'Request not found');
    reply.header('Cache-Control', 'no-store');
    return rows[0];
  });
}
