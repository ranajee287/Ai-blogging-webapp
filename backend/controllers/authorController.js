import prisma from '../lib/prisma.js';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

// @desc    Get all authors
// @route   GET /api/authors
export const getAuthors = async (req, res) => {
  try {
    const authors = await prisma.author.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(authors);
  } catch (error) {
    res.status(500).json({ message: "Error fetching authors" });
  }
};

// @desc    Get author by ID with their posts
export const getAuthorById = async (req, res) => {
  try {
    const author = await prisma.author.findUnique({
      where: { id: req.params.id },
      include: { posts: true }
    });
    
    if (!author) return res.status(404).json({ message: 'Author not found' });
    res.json(author);
  } catch (error) {
    res.status(404).json({ message: 'Author not found' });
  }
};

// @desc    Create new author
export const createAuthor = async (req, res) => {
  try {
    const { name, email, bio, role, status, password } = req.body;
    if (!name || !email) return res.status(400).json({ message: 'Name and email are required' });

    const exists = await prisma.author.findUnique({ where: { email } });
    if (exists) return res.status(400).json({ message: 'Email already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password || 'author123', salt);
    const photo = req.file ? `/uploads/${req.file.filename}` : null;

    const author = await prisma.author.create({
      data: {
        name,
        email,
        bio,
        photo,
        password: hashedPassword,
        role: role || 'author',
        status: status || 'active',
      }
    });

    res.status(201).json(author);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update author profile
export const updateAuthor = async (req, res) => {
  try {
    const authorId = req.params.id;
    const author = await prisma.author.findUnique({ where: { id: authorId } });
    if (!author) return res.status(404).json({ message: 'Author not found' });

    const { name, email, bio, role, status, password } = req.body;
    
    // Email uniqueness check
    if (email && email !== author.email) {
      const exists = await prisma.author.findUnique({ where: { email } });
      if (exists) return res.status(400).json({ message: 'Email already exists' });
    }

    const data = {};
    if (name) data.name = name;
    if (email) data.email = email;
    if (bio !== undefined) data.bio = bio;
    if (role) data.role = role;
    if (status) data.status = status;

    if (req.file) {
      if (author.photo && author.photo.startsWith('/uploads/')) {
        const oldPath = path.join(process.cwd(), author.photo);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      data.photo = `/uploads/${req.file.filename}`;
    }

    if (password) {
       const salt = await bcrypt.genSalt(10);
       data.password = await bcrypt.hash(password, salt);
    }

    const updatedAuthor = await prisma.author.update({
      where: { id: authorId },
      data
    });
    res.json(updatedAuthor);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete author and handle assets/posts
export const deleteAuthor = async (req, res) => {
  try {
    const authorId = req.params.id;
    const author = await prisma.author.findUnique({ where: { id: authorId } });
    if (!author) return res.status(404).json({ message: 'Author not found' });

    // Prisma handles relationships - we can keep posts by setting authorId to null manually if needed, 
    // or just let it fail if not configured. In our schema authorId is optional.
    
    // Clear photo
    if (author.photo && author.photo.startsWith('/uploads/')) {
      const oldPath = path.join(process.cwd(), author.photo);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    await prisma.author.delete({ where: { id: authorId } });
    res.json({ message: 'Author deleted and posts unassigned' });
  } catch (error) {
    res.status(404).json({ message: 'Author not found' });
  }
};

// @desc    Get all posts by author ID
export const getAuthorPosts = async (req, res) => {
  try {
    const posts = await prisma.post.findMany({
      where: { authorId: req.params.id },
      include: { category: true }
    });
    res.json(posts);
  } catch (error) {
    res.status(404).json({ message: 'Author not found' });
  }
};
// @desc    Get total count of authors
export const getAuthorsCount = async (req, res) => {
  try {
    const count = await prisma.author.count();
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: "Error counting authors" });
  }
};
