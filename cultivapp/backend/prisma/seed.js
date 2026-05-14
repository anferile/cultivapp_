/**
 * Database seed script
 * Creates a demo user with crops, activities and expenses
 * Run with: npm run prisma:seed
 */
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clean existing demo data (idempotent)
  await prisma.expense.deleteMany({});
  await prisma.activity.deleteMany({});
  await prisma.supply.deleteMany({});
  await prisma.crop.deleteMany({});
  await prisma.user.deleteMany({ where: { email: { in: ['demo@cultivapp.com', 'admin@cultivapp.com'] } } });

  const passwordHash = await bcrypt.hash('Demo1234!', 10);
  const adminHash = await bcrypt.hash('Admin1234!', 10);

  const demoUser = await prisma.user.create({
    data: {
      fullName: 'Agricultor Demo',
      email: 'demo@cultivapp.com',
      contact: '+57 300 000 0000',
      password: passwordHash,
      role: 'USER',
    },
  });

  await prisma.user.create({
    data: {
      fullName: 'Administrador',
      email: 'admin@cultivapp.com',
      contact: '+57 300 111 1111',
      password: adminHash,
      role: 'ADMIN',
    },
  });

  const crop1 = await prisma.crop.create({
    data: {
      userId: demoUser.id,
      name: 'Maíz Lote A',
      type: 'Maíz',
      location: 'Finca La Esperanza - Lote A',
      sowingDate: new Date('2026-02-15'),
      expectedYield: 1200,
      area: 1.5,
      status: 'GROWING',
    },
  });

  const crop2 = await prisma.crop.create({
    data: {
      userId: demoUser.id,
      name: 'Café Lote Sur',
      type: 'Café',
      location: 'Finca La Esperanza - Sur',
      sowingDate: new Date('2025-09-01'),
      expectedYield: 800,
      area: 2.0,
      status: 'ACTIVE',
    },
  });

  // Activities for crop1
  await prisma.activity.createMany({
    data: [
      {
        cropId: crop1.id,
        type: 'IRRIGATION',
        date: new Date('2026-02-20'),
        description: 'Riego inicial post-siembra',
        cost: 25000,
      },
      {
        cropId: crop1.id,
        type: 'FERTILIZATION',
        date: new Date('2026-03-10'),
        description: 'Aplicación NPK 15-15-15',
        cost: 180000,
      },
      {
        cropId: crop1.id,
        type: 'FUMIGATION',
        date: new Date('2026-04-05'),
        description: 'Control de plagas (gusano cogollero)',
        cost: 120000,
      },
    ],
  });

  await prisma.activity.create({
    data: {
      cropId: crop2.id,
      type: 'IRRIGATION',
      date: new Date('2026-04-15'),
      description: 'Riego programado',
      cost: 30000,
    },
  });

  // Expenses
  await prisma.expense.createMany({
    data: [
      {
        cropId: crop1.id,
        description: 'Compra de semilla certificada',
        amount: 220000,
        category: 'Semillas',
        date: new Date('2026-02-10'),
      },
      {
        cropId: crop1.id,
        description: 'Mano de obra (jornal x 3)',
        amount: 180000,
        category: 'Mano de obra',
        date: new Date('2026-02-15'),
      },
      {
        cropId: crop2.id,
        description: 'Bolsas de fertilizante',
        amount: 95000,
        category: 'Insumos',
        date: new Date('2026-03-20'),
      },
    ],
  });

  // Supplies
  await prisma.supply.createMany({
    data: [
      {
        userId: demoUser.id,
        name: 'NPK 15-15-15',
        category: 'Fertilizante',
        unit: 'kg',
        quantity: 50,
        unitCost: 3500,
        supplier: 'AgroInsumos S.A.',
      },
      {
        userId: demoUser.id,
        name: 'Glifosato',
        category: 'Herbicida',
        unit: 'L',
        quantity: 10,
        unitCost: 28000,
        supplier: 'AgroInsumos S.A.',
      },
    ],
  });

  console.log('Seed completed:');
  console.log('  - demo@cultivapp.com / Demo1234!');
  console.log('  - admin@cultivapp.com / Admin1234!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
