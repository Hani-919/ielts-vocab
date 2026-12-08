import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const testStudent = await prisma.user.upsert({
    where: { email: 'hanieh@example.com' },
    update: {},
    create: {
      email: 'hanieh@example.com',
      name: 'Hanieh',
      role: 'STUDENT',
    },
  });

  console.log('Test student is ready:');
  console.log({
    id: testStudent.id,
    email: testStudent.email,
    name: testStudent.name,
  });
}

main()
  .catch((error) => {
    console.error('Could not create the test student:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
