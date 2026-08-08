import { PrismaClient } from '@prisma/client';

// Single shared client. Prisma manages its own pool.
export const prisma = new PrismaClient();

export async function databaseStatus(): Promise<'connected' | 'unconfigured' | 'error'> {
  if (!process.env['DATABASE_URL']) return 'unconfigured';
  try {
    await prisma.$queryRaw`SELECT 1`;
    return 'connected';
  } catch {
    return 'error';
  }
}
