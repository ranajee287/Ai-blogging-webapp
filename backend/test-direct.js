import { PrismaClient } from '@prisma/client';
import 'dotenv/config';

async function testDirect() {
  console.log('Testing DIRECT Prisma Connection...');
  const prisma = new PrismaClient();
  
  try {
    const start = Date.now();
    await prisma.$connect();
    console.log('✅ Connected in', Date.now() - start, 'ms');
    
    const count = await prisma.category.count();
    console.log('📊 Categories:', count);
    
    await prisma.$disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Direct Connection Failed:', error.message);
    process.exit(1);
  }
}

testDirect();
