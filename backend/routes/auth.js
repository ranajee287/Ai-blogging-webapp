import express from 'express';
import { supabase, supabaseAdmin } from '../config/supabase.js';

const router = express.Router();

// @desc    Register new author / admin
// @route   POST /api/auth/register
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  console.log('--- SIGNUP ATTEMPT ---', { name, email, role: req.body.role || 'author' });

  try {
    const userRole = req.body.role || 'author';
    
    // 1. Create user in Supabase Auth
    console.log('Step 1: Creating auth user...');
    const { data, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: name, role: userRole }
    });

    if (authError) {
      console.error('Auth Error at Signup:', authError.message);
      throw authError;
    }

    console.log('Step 2: User ID created:', data.user.id);

    // 2. Add to public metadata table
    const { error: dbError } = await supabaseAdmin
      .from('admins')
      .insert([{ id: data.user.id, full_name: name, role: userRole }]);

    if (dbError) {
      console.error('DB Error at Signup (public.admins):', dbError.message);
      throw dbError;
    }

    console.log('--- SIGNUP SUCCESS ---');
    res.status(201).json({ 
      success: true, 
      message: 'Account created successfully! You can now log in.' 
    });
  } catch (error) {
    console.error('GLOBAL REGISTRATION ERROR:', error.message);
    res.status(400).json({ success: false, message: error.message });
  }
});

// @desc    Admin login — uses Supabase Auth
// @route   POST /api/auth/login
// @access  Public
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Missing email or password' });
  }

  try {
    // 1. Authenticate with Supabase Auth
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;

    // 2. Clear password from response (optional as Supabase Auth doesn't return it)
    const { user, session } = data;

    // 3. Set httpOnly cookie for server-side auth support
    res.cookie('admin_token', session.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    // 4. Send back JWT for frontend localStorage
    res.status(200).json({
      success: true,
      token: session.access_token,
      user: {
        id: user.id,
        email: user.email,
        name: user.user_metadata?.full_name || 'User',
        full_name: user.user_metadata?.full_name || 'User',
        role: user.user_metadata?.role || 'author'
      }
    });

  } catch (error) {
    console.error('Login Error:', error.message);
    res.status(401).json({ success: false, message: error.message || 'Invalid credentials' });
  }
});

// @desc    Admin logout
// @route   POST /api/auth/logout
// @access  Public
router.post('/logout', async (req, res) => {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;

    res.clearCookie('admin_token');
    res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout Error:', error.message);
    res.status(500).json({ success: false, message: 'An error occurred during logout' });
  }
});

import protect from '../middleware/authMiddleware.js';

// @desc    Get current admin profile
// @route   GET /api/auth/profile
// @access  Private
router.get('/profile', protect, async (req, res) => {
  res.status(200).json({
    success: true,
    user: {
      id: req.user.id,
      email: req.user.email,
      name: req.user.user_metadata?.full_name || 'User',
      full_name: req.user.user_metadata?.full_name || 'User',
      role: req.user.user_metadata?.role || 'author'
    }
  });
});

export default router;
