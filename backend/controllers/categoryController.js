import prisma from '../lib/prisma.js';

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
export const getCategories = async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
       orderBy: { name: 'asc' }
    });
    res.json(categories);
  } catch (error) {
    console.error("GET_CATEGORIES_ERROR:", error);
    res.status(500).json({ message: "Error fetching categories", error: error.message });
  }
};

// @desc    Get single category by id or slug
// @route   GET /api/categories/:id
// @access  Public
export const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await prisma.category.findFirst({
      where: {
        OR: [
          { id },
          { slug: id }
        ]
      }
    });
    
    if (category) {
      res.json(category);
    } else {
      res.status(404).json({ message: "Category not found" });
    }
  } catch (error) {
    res.status(404).json({ message: "Category not found" });
  }
};

export const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    
    const exists = await prisma.category.findUnique({ where: { slug } });
    if (exists) {
      return res.status(400).json({ message: "Category already exists" });
    }

    const category = await prisma.category.create({
      data: { name, slug, description }
    });
    res.status(201).json(category);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;
    
    const data = {};
    if (name) {
       data.name = name;
       data.slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    }
    if (description !== undefined) data.description = description;

    const updatedCategory = await prisma.category.update({
      where: { id },
      data
    });
    res.json(updatedCategory);
  } catch (error) {
    res.status(404).json({ message: "Category not found" });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    await prisma.category.delete({ where: { id: req.params.id } });
    res.json({ message: "Category removed" });
  } catch (error) {
    res.status(404).json({ message: "Category not found" });
  }
};
