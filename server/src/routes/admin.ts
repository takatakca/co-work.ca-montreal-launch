import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireStaff } from '../lib/auth.js';
import { ApiError } from '../lib/errors.js';
import { featureFlags } from '../lib/env.js';

const leadStatus = z.enum(['new', 'contacted', 'qualified', 'closed', 'spam']);
const bookingStatus = z.enum([
  'new',
  'reviewing',
  'contacted',
  'confirmed_manually',
  'declined',
  'spam',
]);

export async function adminRoutes(app: FastifyInstance) {
  app.addHook('preHandler', async (request) => {
    await requireStaff(request);
  });

  app.get('/api/admin/leads', async (request) => {
    const query = z
      .object({
        status: leadStatus.optional(),
        limit: z.coerce.number().int().min(1).max(200).default(100),
      })
      .parse(request.query ?? {});

    return prisma.workspaceLead.findMany({
      where: query.status ? { status: query.status } : undefined,
      orderBy: { createdAt: 'desc' },
      take: query.limit,
    });
  });

  app.patch('/api/admin/leads/:id/status', async (request) => {
    const { id } = z.object({ id: z.string().min(1) }).parse(request.params);
    const body = z.object({ status: leadStatus }).safeParse(request.body);
    if (!body.success) throw new ApiError(422, 'validation_error', 'Invalid status');
    return prisma.workspaceLead.update({ where: { id }, data: { status: body.data.status } });
  });

  app.get('/api/admin/booking-requests', async (request) => {
    const query = z
      .object({
        status: bookingStatus.optional(),
        limit: z.coerce.number().int().min(1).max(200).default(100),
      })
      .parse(request.query ?? {});

    return prisma.bookingRequest.findMany({
      where: query.status ? { status: query.status } : undefined,
      orderBy: { createdAt: 'desc' },
      take: query.limit,
      include: { location: true, product: true, room: true },
    });
  });

  app.patch('/api/admin/booking-requests/:id/status', async (request) => {
    const { id } = z.object({ id: z.string().min(1) }).parse(request.params);
    const body = z.object({ status: bookingStatus }).safeParse(request.body);
    if (!body.success) throw new ApiError(422, 'validation_error', 'Invalid status');
    return prisma.bookingRequest.update({ where: { id }, data: { status: body.data.status } });
  });

  app.get('/api/admin/integrations', async () => {
    const stored = await prisma.integrationStatus.findMany();
    return { flags: featureFlags(), stored };
  });
}
