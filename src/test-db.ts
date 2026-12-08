import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.$connect();
  console.log('✅ Connected to PostgreSQL!');

  try {
    const userCount = await prisma.user.count();
    console.log('👤 User count:', userCount);
  } finally {
    await prisma.$disconnect();
    console.log('🔌 Connection closed cleanly.');
  }
}

main().catch(console.error);
