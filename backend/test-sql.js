import { neon } from '@neondatabase/serverless';
import 'dotenv/config';

async function testSql() {
  const connectionString = process.env.DATABASE_URL;
  console.log('Testing Raw Neon SQL...');
  
  try {
    const sql = neon(connectionString);
    const result = await sql`SELECT 1 as connected`;
    console.log('✅ Result:', result);
    process.exit(0);
  } catch (error) {
    console.error('❌ SQL Failed:', error.message);
    process.exit(1);
  }
}

testSql();
