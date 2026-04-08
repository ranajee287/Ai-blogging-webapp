import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceKey) {
  console.log('--- Missing Supabase Config in .env ---');
  console.log('URL:', supabaseUrl ? 'Found' : 'Missing');
  console.log('Anon Key:', supabaseAnonKey ? 'Found' : 'Missing');
  console.log('Service Role Key:', supabaseServiceKey ? 'Found' : 'Missing');
}

// 1. Regular client (honors RLS) — for public feed
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// 2. Secret client (bypasses RLS) — for protected CRUD operations
//    Never expose the service key to the browser!
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

export default supabase;
