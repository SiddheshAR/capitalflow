import { PrismaPg } from '@prisma/adapter-pg';
import { config } from 'dotenv';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '../src/generated/prisma/client.js';

config({
  path: fileURLToPath(new URL('../.env', import.meta.url)),
});

const connectionString = process.env.DATABASE_URL;

if (!connectionString || connectionString.includes('REPLACE_ME')) {
  throw new Error('Set DATABASE_URL in services/deals/.env');
}

const ids = {
  organization: '00000000-0000-4000-8000-000000000101',
  alpha: '00000000-0000-4000-8000-000000000104',
  beta: '00000000-0000-4000-8000-000000000105',
} as const;

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

try {
  await prisma.$transaction(async (tx) => {
    for (const project of [
      { id: ids.alpha, name: 'Project Alpha' },
      { id: ids.beta, name: 'Project Beta' },
    ]) {
      await tx.project.upsert({
        where: { id: project.id },
        update: {
          organizationId: ids.organization,
          name: project.name,
        },
        create: {
          id: project.id,
          organizationId: ids.organization,
          name: project.name,
          stage: 'DRAFT',
          status: 'ACTIVE',
          version: 1,
        },
      });
    }
  });

  console.log('Seed complete: 2 Deals projects');
} catch (error) {
  console.error('Deals seed failed:', error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}