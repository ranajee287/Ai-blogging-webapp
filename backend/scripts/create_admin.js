import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function createAdmin() {
  const email = 'globaladminblogowner@gmail.com'; 
  const password = 'GlobalAdmin2026!'; 
  const name = 'Global Admin';

  console.log('--- Initializing Admin Creation ---');

  // 1. Create user in Supabase Auth
  const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: name,
      role: 'admin'
    }
  });

  if (authError) {
    console.error('Auth Error:', authError.message);
    return;
  }

  const userId = authUser.user.id;
  console.log(`User created in Auth: ${userId}`);

  // 2. Add to public.admins table
  const { error: dbError } = await supabaseAdmin
    .from('admins')
    .insert([{
      id: userId,
      full_name: name,
      role: 'admin'
    }]);

  if (dbError) {
    console.error('Database Error:', dbError.message);
  } else {
    console.log('SUCCESS: Admin user created and promoted.');
    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);
  }
}

createAdmin();
