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
  const message = isProd ? 'Internal server error' : (err as Error)?.message ?? 'Unknown error';
  if (!isProd) console.error(err);
  return reply.status(500).send({ error: { code: 'internal_error', message, details: null } });
}
