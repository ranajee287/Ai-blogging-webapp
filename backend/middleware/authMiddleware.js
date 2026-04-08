import { supabase } from '../config/supabase.js';

export const protect = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1] || req.cookies?.admin_token;

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token' });
  }

  try {
    // 1. Get user details from Supabase Auth
    //    Verification is done automatically by Supabase's API
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }

    // 2. Attach user profile to request object
    req.user = user;
    next();
  } catch (error) {
    console.error('Auth Middleware Error:', error.message);
    res.status(401).json({ success: false, message: 'Authentication failed' });
  }
};

export default protect;
