import pkg from 'pg';
const { Client } = pkg;
import 'dotenv/config';

async function testSupabase() {
  const connectionString = process.env.DATABASE_URL;
  console.log('--- Supabase Connection Status ---');
  console.log('Targeting:', connectionString.replace(/:[^:@]+@/, ':****@'));

  const client = new Client({
    connectionString: connectionString,
    ssl: {
      rejectUnauthorized: false
    }
  });

  try {
    console.log('⏳ Connecting...');
    await client.connect();
    console.log('✅ Connected to Supabase!');
    
    const res = await client.query('SELECT NOW()');
    console.log('🕒 Server time:', res.rows[0].now);
    
    await client.end();
    console.log('--- Test Finished ---');
  } catch (err) {
    console.error('❌ Connection Error:', err.message);
    if (err.stack) console.error(err.stack);
  }
}

testSupabase();
