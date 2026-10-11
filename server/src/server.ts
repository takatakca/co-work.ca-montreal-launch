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
  const app = Fastify({ logger: !isProd, trustProxy: true });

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

  app.get('/api/health', async () => ({
    status: 'ok',
    version: VERSION,
    database: await databaseStatus(),
    timestamp: new Date().toISOString(),
  }));

  await app.register(publicRoutes);
  await app.register(adminRoutes);
  await app.register(memberRoutes);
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
