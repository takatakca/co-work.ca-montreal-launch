import Fastify from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import { allowedOrigins, env, isProd } from './lib/env.js';
import { databaseStatus, prisma } from './lib/prisma.js';
import { sendError } from './lib/errors.js';
import { publicRoutes } from './routes/public.js';
import { adminRoutes } from './routes/admin.js';
import { memberRoutes } from './routes/me.js';
import { coworkRoutes } from './routes/cowork.js';

const VERSION = '0.1.0';

export async function buildServer() {
  const app = Fastify({
    logger: !isProd,
    // Never trust arbitrary X-Forwarded-For on the tenant API; otherwise an
    // attacker can spoof their IP to bypass public lead rate limits. Keep the
    // previous trustProxy behavior for the unrelated legacy service.
    trustProxy: env.coworkApiOnly
      ? (env.coworkTrustedProxyCidrs.length > 0 ? env.coworkTrustedProxyCidrs : false)
      : true,
  });

  await app.register(cors, {
    origin: (origin, cb) => {
      if (!origin) return cb(null, true); // curl / server-to-server
      cb(null, allowedOrigins().includes(origin));
    },
    methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
    credentials: false,
  });

  // Rate limit is applied globally; public POST routes are the main target.
  await app.register(rateLimit, {
    global: true,
    max: 60,
    timeWindow: '1 minute',
  });

  app.setErrorHandler((error, _request, reply) => sendError(reply, error));
  app.setNotFoundHandler((_request, reply) =>
    reply.status(404).send({ error: { code: 'not_found', message: 'Route not found', details: null } }),
  );

  // Pure process liveness for Docker/Coolify only. This does NOT mean the
  // external Auth service, database, tenant mapping or lead flows are ready.
  app.get('/healthz', async () => ({ ok: true, service: 'cowork-api', ready: false }));

  app.get('/api/health', async () => ({
    status: env.coworkApiOnly ? 'configuration_only' : 'ok',
    version: VERSION,
    // COWORK tenant health is unverified until controlled DB/Auth E2E passes.
    database: env.coworkApiOnly ? 'not_checked' : await databaseStatus(),
    timestamp: new Date().toISOString(),
  }));

  // A dedicated CO-WORK tenant service must never expose the old Prisma routes
  // or legacy global admin handler alongside a new TAKATAK V1 tenant.
  if (!env.coworkApiOnly) {
    await app.register(publicRoutes);
    await app.register(adminRoutes);
    await app.register(memberRoutes);
  }
  await app.register(coworkRoutes);

  return app;
}

// Only auto-start when executed directly (keeps the module importable in tests).
if (process.env['VITEST'] === undefined) {
  const app = await buildServer();
  try {
    await app.listen({ port: env.port, host: '0.0.0.0' });
  } catch (err) {
    app.log.error(err);
    await prisma.$disconnect();
    process.exit(1);
  }
}
