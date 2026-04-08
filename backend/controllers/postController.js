import prisma from '../lib/prisma.js';

// @desc    Get all posts
// @route   GET /api/posts
// @access  Public
export const getPosts = async (req, res) => {
  try {
    const posts = await prisma.post.findMany({
      include: {
        category: true,
        author: {
          select: { name: true, photo: true, bio: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(posts);
  } catch (error) {
    console.error("GET_POSTS_ERROR:", error);
    res.status(500).json({ message: "Error fetching posts", error: error.message });
  }
};

// @desc    Get single post by ID or Slug
// @route   GET /api/posts/:id
// @access  Public
export const getPostById = async (req, res) => {
  try {
    const { id } = req.params;
    const post = await prisma.post.findFirst({
      where: {
        OR: [
          { id },
          { slug: id }
        ]
      },
      include: {
        category: true,
        author: {
           select: { name: true, photo: true, bio: true }
        }
      }
    });
    
    if (post) {
      res.json(post);
    } else {
      res.status(404).json({ message: "Post not found" });
    }
  } catch (error) {
    res.status(404).json({ message: "Post not found" });
  }
};

// @desc    Create new post
export const createPost = async (req, res) => {
  try {
    const { title, content, excerpt, featuredImage, category, status } = req.body;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    
    const exists = await prisma.post.findUnique({ where: { slug } });
    if (exists) {
      return res.status(400).json({ message: "A post with this title already exists" });
    }

    const post = await prisma.post.create({
      data: {
        title,
        slug,
        content,
        excerpt,
        featuredImage,
        status: status || 'draft',
        categoryId: category,
        authorId: req.user?.id || null, // from middleware
      },
      include: {
        category: true,
        author: { select: { name: true, photo: true, bio: true } }
      }
    });

    // Emit real-time update
    const io = req.app.get('io');
    if (io && post.authorId) {
      io.to(`author_${post.authorId}`).emit('post_updated', post);
    }

    res.status(201).json(post);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update existing post
export const updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, excerpt, featuredImage, category, status } = req.body;
    
    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) return res.status(404).json({ message: "Post not found" });

    const data = {};
    if (title && title !== post.title) {
        data.title = title;
        data.slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    }
    
    if (content) data.content = content;
    if (excerpt !== undefined) data.excerpt = excerpt;
    if (featuredImage !== undefined) data.featuredImage = featuredImage;
    if (category) data.categoryId = category;
    if (status) data.status = status;

    const updatedPost = await prisma.post.update({
      where: { id },
      data,
      include: {
        category: true,
        author: { select: { name: true, photo: true, bio: true } }
      }
    });

    const io = req.app.get('io');
    if (io && updatedPost.authorId) {
      io.to(`author_${updatedPost.authorId}`).emit('post_updated', updatedPost);
    }

    res.json(updatedPost);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete post
export const deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) return res.status(404).json({ message: "Post not found" });

    const authorId = post.authorId;
    await prisma.post.delete({ where: { id } });
    
    const io = req.app.get('io');
    if (io && authorId) {
      io.to(`author_${authorId}`).emit('post_deleted', id);
    }
    
    res.json({ message: "Post removed" });
  } catch (error) {
    res.status(404).json({ message: "Post not found" });
  }
};
