import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon';
import { neon } from '@neondatabase/serverless';

// Debug Probing for High-Integrity Gateway Validation
const connectionString = process.env.DATABASE_URL;
console.log('--- PRISMA_JS_ENV_CHECK ---', connectionString ? 'URL_EXISTS' : 'URL_MISSING');

const sql = neon(connectionString);
const adapter = new PrismaNeon(sql);
const prisma = new PrismaClient({ adapter });

export default prisma;
