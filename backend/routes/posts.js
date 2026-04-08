import express from 'express';
import { supabase } from '../config/supabase.js';

const router = express.Router();

// @desc    Get all published posts with pagination
// @route   GET /api/posts?page=1&limit=6
router.get('/', async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 6;
  const start = (page - 1) * limit;
  const end = start + limit - 1;

  try {
    const { data: posts, error, count } = await supabase
      .from('posts')
      .select('*, category:categories(name), createdAt:created_at, updatedAt:updated_at', { count: 'exact' })
      .eq('status', 'published')
      .order('created_at', { ascending: false })
      .range(start, end);

    if (error) throw error;

    res.status(200).json({
      success: true,
      posts,
      total: count || posts.length,
      page,
      totalPages: Math.ceil((count || posts.length) / limit)
    });
  } catch (error) {
    console.error('Fetch Posts Error:', error.message);
    res.status(500).json({ success: false, message: 'Could not fetch posts' });
  }
});

// @desc    Search posts by keyword
// @route   GET /api/posts/search?q=keyword
router.get('/search', async (req, res) => {
  const query = req.query.q;

  if (!query) {
    return res.status(400).json({ success: false, message: 'Please provide a search term' });
  }

  try {
    const { data: posts, error } = await supabase
      .from('posts')
      .select('*, category:categories(name), createdAt:created_at, updatedAt:updated_at')
      .eq('status', 'published')
      .or(`title.ilike.%${query}%,body.ilike.%${query}%`)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.status(200).json({ success: true, posts });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Search failed' });
  }
});

// @desc    Get single post by slug
// @route   GET /api/posts/:slug
router.get('/:slug', async (req, res) => {
  const { slug } = req.params;

  try {
    const { data: post, error } = await supabase
      .from('posts')
      .select('*, category:categories(*), createdAt:created_at, updatedAt:updated_at')
      .eq('slug', slug)
      .eq('status', 'published')
      .single();

    if (error || !post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    // Increment views (optional — Supabase RLS may prevent this for public users)
    // We can use supabaseAdmin here if we want view tracking to work for everyone
    /* const { error: viewError } = await supabase.from('posts')
      .update({ views: (post.views || 0) + 1 })
      .eq('id', post.id); */

    res.status(200).json({ success: true, post });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Post lookup failed' });
  }
});

export default router;
