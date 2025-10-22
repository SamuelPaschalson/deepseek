// backend/controllers/categoryController.js
const { pool } = require('../config/database');

exports.getCategories = async (req, res) => {
  try {
    const [categories] = await pool.execute(
      `SELECT c.*, 
              COUNT(p.id) as product_count,
              (SELECT name FROM categories WHERE id = c.parent_id) as parent_name
       FROM categories c 
       LEFT JOIN products p ON c.id = p.category_id AND p.is_active = TRUE
       WHERE c.is_active = TRUE
       GROUP BY c.id
       ORDER BY c.name`
    );

    res.json({
      success: true,
      data: { categories },
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching categories',
    });
  }
};

exports.getCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const [categories] = await pool.execute(
      `SELECT c.*, 
              (SELECT name FROM categories WHERE id = c.parent_id) as parent_name
       FROM categories c 
       WHERE c.id = ? AND c.is_active = TRUE`,
      [id]
    );

    if (categories.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    // Get subcategories
    const [subcategories] = await pool.execute(
      'SELECT * FROM categories WHERE parent_id = ? AND is_active = TRUE',
      [id]
    );

    const category = categories[0];
    category.subcategories = subcategories;

    res.json({
      success: true,
      data: { category },
    });
  } catch (error) {
    console.error('Get category error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching category',
    });
  }
};

exports.createCategory = async (req, res) => {
  try {
    const { name, description, image_url, parent_id } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required',
      });
    }

    const [result] = await pool.execute(
      'INSERT INTO categories (name, description, image_url, parent_id) VALUES (?, ?, ?, ?)',
      [name, description, image_url, parent_id]
    );

    const [categories] = await pool.execute(
      'SELECT * FROM categories WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: { category: categories[0] },
    });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating category',
    });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, image_url, parent_id, is_active } = req.body;

    // Check if category exists
    const [categories] = await pool.execute(
      'SELECT * FROM categories WHERE id = ?',
      [id]
    );

    if (categories.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    await pool.execute(
      `UPDATE categories 
       SET name = ?, description = ?, image_url = ?, parent_id = ?, is_active = ?
       WHERE id = ?`,
      [name, description, image_url, parent_id, is_active, id]
    );

    const [updatedCategories] = await pool.execute(
      'SELECT * FROM categories WHERE id = ?',
      [id]
    );

    res.json({
      success: true,
      message: 'Category updated successfully',
      data: { category: updatedCategories[0] },
    });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating category',
    });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if category exists and has products
    const [products] = await pool.execute(
      'SELECT COUNT(*) as product_count FROM products WHERE category_id = ?',
      [id]
    );

    if (products[0].product_count > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete category with existing products',
      });
    }

    // Check for subcategories
    const [subcategories] = await pool.execute(
      'SELECT COUNT(*) as subcategory_count FROM categories WHERE parent_id = ?',
      [id]
    );

    if (subcategories[0].subcategory_count > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete category with existing subcategories',
      });
    }

    await pool.execute('DELETE FROM categories WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Category deleted successfully',
    });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting category',
    });
  }
};
