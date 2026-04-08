import express from 'express';
import { supabaseAdmin } from '../config/supabase.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply auth protection to all administrative routes
router.use(protect);

// @desc    Admin dashboard stats
// @route   GET /api/admin/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const isAuthor = req.user.user_metadata?.role === 'author';
    
    let totalQuery = supabaseAdmin.from('posts').select('*', { count: 'exact', head: true });
    let pubQuery = supabaseAdmin.from('posts').select('*', { count: 'exact', head: true }).eq('status', 'published');
    
    if (isAuthor) {
      totalQuery = totalQuery.eq('author_id', req.user.id);
      pubQuery = pubQuery.eq('author_id', req.user.id);
    }

    const { count: totalPosts, error: totalErr } = await totalQuery;
    const { count: publishedPosts, error: pubErr } = await pubQuery;
    const { count: totalCategories, error: catErr } = await supabaseAdmin.from('categories').select('*', { count: 'exact', head: true });

    if (totalErr || pubErr || catErr) throw new Error('Database stats aggregation failed');

    res.status(200).json({
      success: true,
      stats: {
        total: totalPosts || 0,
        published: publishedPosts || 0,
        drafts: (totalPosts || 0) - (publishedPosts || 0),
        categories: totalCategories || 0
      }
    });

  } catch (error) {
    console.error('Admin Stats Error:', error.message);
    res.status(500).json({ success: false, message: 'Could not fetch dashboard statistics' });
  }
});

// @desc    Get all posts (Admin view: draft + published)
// @route   GET /api/admin/posts
router.get('/posts', async (req, res) => {
  try {
    const isAuthor = req.user.user_metadata?.role === 'author';
    let query = supabaseAdmin.from('posts').select('*, category:categories(name), createdAt:created_at, updatedAt:updated_at');
    
    if (isAuthor) {
      query = query.eq('author_id', req.user.id);
    }

    const { data: posts, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;
    res.status(200).json({ success: true, posts });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve posts for admin' });
  }
});

// @desc    Create new post
// @route   POST /api/admin/posts
router.post('/posts', async (req, res) => {
  const { title, excerpt, content, category, status, is_featured, featuredImage } = req.body;
  const slug = (title || 'new-post').toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '') + '-' + Date.now();

  try {
    const { data: post, error } = await supabaseAdmin
      .from('posts')
      .insert([{
        title, 
        slug, 
        excerpt, 
        body: content, 
        category_id: category, 
        status, 
        is_featured, 
        featured_image: featuredImage,
        author_id: req.user.id,
        author_name: req.user.user_metadata?.full_name || 'Admin',
        updated_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) throw error;
    res.status(201).json({ success: true, post });
  } catch (error) {
    console.error('Post Creation Error:', error.message);
    res.status(400).json({ success: false, message: error.message || 'Validation error' });
  }
});

// @desc    Update existing post
// @route   PUT /api/admin/posts/:id
router.put('/posts/:id', async (req, res) => {
  const { id } = req.params;
  const { title, excerpt, content, category, status, is_featured, featuredImage } = req.body;

  try {
    const { data: post, error } = await supabaseAdmin
      .from('posts')
      .update({
        title,
        excerpt,
        body: content,
        category_id: category,
        status,
        is_featured,
        featured_image: featuredImage,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error || !post) throw error || new Error('Resource not found');
    res.status(200).json({ success: true, post });
  } catch (error) {
    console.error('Update Error:', error.message);
    res.status(400).json({ success: false, message: 'Update failed' });
  }
});

// @desc    Delete post
// @route   DELETE /api/admin/posts/:id
router.delete('/posts/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const { error } = await supabaseAdmin.from('posts').delete().eq('id', id);
    if (error) throw error;
    res.status(200).json({ success: true, message: 'Resource deleted' });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Deletion failed' });
  }
});

// @desc    Get total author count
// @route   GET /api/admin/authors/count
router.get('/authors/count', async (req, res) => {
  try {
    const { count, error } = await supabaseAdmin.from('admins').select('*', { count: 'exact', head: true });
    if (error) throw error;
    res.json({ success: true, count: count || 0 });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to count authors' });
  }
});

export default router;
