import express from 'express';
import { supabase } from '../config/supabase.js';

const router = express.Router();

// @desc    Get all categories
// @route   GET /api/categories
router.get('/', async (req, res) => {
  try {
    const { data: categories, error } = await supabase
      .from('categories')
      .select('*')
      .order('name', { ascending: true });

    if (error) throw error;

    res.status(200).json({ success: true, categories });
  } catch (error) {
    console.error('Fetch Categories Error:', error.message);
    res.status(500).json({ success: false, message: error.message || 'Could not fetch categories' });
  }
});

export default router;
