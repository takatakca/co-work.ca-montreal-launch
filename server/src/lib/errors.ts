// Consistent JSON error shape; never leak stack traces in production.
import type { FastifyReply } from 'fastify';
import { isProd } from './env.js';

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

export function sendError(reply: FastifyReply, err: unknown) {
  if (err instanceof ApiError) {
    return reply.status(err.statusCode).send({
      error: { code: err.code, message: err.message, details: err.details ?? null },
    });
  }
  // Fastify and its rate-limit plugin carry their own statusCode. Preserve
  // safe client-error statuses (especially 429) rather than accidentally
  // returning a misleading 500 and causing a client to retry aggressively.
  const reported = (err as { statusCode?: unknown })?.statusCode;
  const status = typeof reported === 'number' &&
    Number.isInteger(reported) && reported >= 400 && reported < 500 ? reported : 500;
  if (status !== 500) {
    const message = status === 429 ? 'Too many requests; retry later' : 'Request rejected';
    const code = status === 429 ? 'rate_limited' : 'request_rejected';
    return reply.status(status).send({ error: { code, message, details: null } });
  }
  const message = isProd ? 'Internal server error' : (err as Error)?.message ?? 'Unknown error';
  if (!isProd) console.error(err);
  return reply.status(500).send({ error: { code: 'internal_error', message, details: null } });
}
