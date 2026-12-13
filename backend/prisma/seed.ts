import { PrismaClient } from '@prisma/client';
import { createInitialData } from '../src/data/seed-data';

const prisma = new PrismaClient();

async function main() {
  const data = createInitialData();

  for (const user of data.users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: user as any,
    });
  }

  for (const project of data.projects) {
    await prisma.project.upsert({
      where: { code: project.code },
      update: {},
      create: project as any,
    });
  }

  console.log('Seeded BuildTrack Pakistan PostgreSQL database.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
