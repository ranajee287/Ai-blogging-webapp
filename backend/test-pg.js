import { PrismaClient } from '@prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon';
import { neon } from '@neondatabase/serverless';
import 'dotenv/config';

async function testConnection() {
  const connectionString = process.env.DATABASE_URL;
  console.log('Testing Neon PostgreSQL Connection...');
  console.log('URL length:', connectionString?.length || 0);
  
  try {
    const sql = neon(connectionString);
    const adapter = new PrismaNeon(sql);
    const prisma = new PrismaClient({ 
      adapter,
      datasourceUrl: connectionString
    });
    
    await prisma.$connect();
    console.log('✅ Connection Successful!');
    
    const categoryCount = await prisma.category.count();
    console.log('📊 Category Count:', categoryCount);
    
    await prisma.$disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Connection Failed:', error.message);
    process.exit(1);
  }
}

testConnection();
