import 'dotenv/config';
import pg from 'pg';

async function test() {
    console.log('--- TESTING PG CONNECTION (DIRECT) ---');
    
    // Removing -pooler for high-integrity direct-Matrix handshake
    const connectionString = 'postgresql://neondb_owner:npg_RB5vD6TICLsn@ep-restless-king-ajqaqhhi.us-east-2.aws.neon.tech/neondb?sslmode=require';
    
    const pool = new pg.Pool({ 
        connectionString,
        ssl: { rejectUnauthorized: false }
    });
    
    try {
        const res = await pool.query('SELECT NOW()');
        console.log('✅ Connection Successful:', res.rows[0]);
    } catch (err) {
        console.error('❌ Connection Failed:', err.message);
    } finally {
        await pool.end();
    }
}

test();
