import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireUser } from '../lib/auth.js';

const profileSchema = z.object({
  firstName: z.string().trim().max(100).optional(),
  lastName: z.string().trim().max(100).optional(),
  company: z.string().trim().max(150).optional(),
  teamSize: z.string().trim().max(50).optional(),
  workspaceInterest: z.string().trim().max(80).optional(),
  preferredLanguage: z.enum(['en', 'fr']).optional(),
});

export async function memberRoutes(app: FastifyInstance) {
  app.get('/api/me', async (request) => {
    const user = await requireUser(request);
    const profile = await prisma.userProfile.findUnique({
      where: { supabaseUserId: user.id },
      include: { roles: true },
    });
    return {
      id: user.id,
      email: user.email,
      roles: profile?.roles.map((r) => r.role) ?? [],
      hasProfile: Boolean(profile),
    };
  });

  app.get('/api/me/profile', async (request) => {
    const user = await requireUser(request);
    return (
      (await prisma.userProfile.findUnique({ where: { supabaseUserId: user.id } })) ?? {
        supabaseUserId: user.id,
        email: user.email,
        preferredLanguage: 'en',
      }
    );
  });

  app.patch('/api/me/profile', async (request) => {
    const user = await requireUser(request);
    const data = profileSchema.parse(request.body ?? {});
    return prisma.userProfile.upsert({
      where: { supabaseUserId: user.id },
      create: { supabaseUserId: user.id, email: user.email, ...data },
      update: data,
    });
  });

  // Members only ever see requests submitted with their own email address.
  app.get('/api/me/booking-requests', async (request) => {
    const user = await requireUser(request);
    if (!user.email) return [];
    return prisma.bookingRequest.findMany({
      where: { email: user.email },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  });
}
