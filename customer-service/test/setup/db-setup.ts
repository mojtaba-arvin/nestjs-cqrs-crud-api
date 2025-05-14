import { PrismaClient } from '@prisma/client';

export default async function () {
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: process.env.TEST_DATABASE_URL,
      },
    },
  });

  await prisma.$connect();
  await prisma.$executeRaw`CREATE SCHEMA IF NOT EXISTS test`;
  (global as any).__PRISMA__ = prisma;
}
