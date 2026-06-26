import 'dotenv/config';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Connecting to DB:', process.env.DATABASE_URL?.substring(0, 50) + '...');
  
  const users = await prisma.user.findMany({
    select: { id: true, email: true, name: true, role: true, password: true }
  });
  
  console.log(`\nTotal users found: ${users.length}`);
  for (const u of users) {
    console.log(`\n  Email: ${u.email}`);
    console.log(`  Name: ${u.name}`);
    console.log(`  Role: ${u.role}`);
    console.log(`  Has password: ${!!u.password}`);
    if (u.password) {
      const testMatch = await bcrypt.compare('owner123', u.password);
      console.log(`  Password 'owner123' matches: ${testMatch}`);
    }
  }

  if (users.length === 0) {
    console.log('\nNo users found! Run the seed script first.');
    console.log('Running seed now...');
    const hashedPassword = await bcrypt.hash('owner123', 10);
    const owner = await prisma.user.upsert({
      where: { email: 'owner@example.com' },
      update: {},
      create: {
        email: 'owner@example.com',
        name: 'Admin Owner',
        password: hashedPassword,
        role: 'OWNER',
      },
    });
    console.log('Created owner:', owner.email, owner.role);
  }
}

main()
  .then(() => { prisma.$disconnect(); pool.end(); })
  .catch((e) => { console.error('ERROR:', e.message); process.exit(1); });
