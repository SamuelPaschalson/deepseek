// backend/controllers/productController.js
const { pool } = require('../config/database');
const { validationResult } = require('express-validator');

exports.getProducts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      minPrice,
      maxPrice,
      sort = 'newest',
    } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT p.*, c.name as category_name, u.first_name as seller_name 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
      LEFT JOIN users u ON p.seller_id = u.id 
      WHERE p.is_active = TRUE
    `;
    let countQuery =
      'SELECT COUNT(*) as total FROM products p WHERE p.is_active = TRUE';
    const params = [];
    const countParams = [];

    // Filters
    if (category) {
      query += ' AND p.category_id = ?';
      countQuery += ' AND p.category_id = ?';
      params.push(category);
      countParams.push(category);
    }

    if (minPrice) {
      query += ' AND p.price >= ?';
      countQuery += ' AND p.price >= ?';
      params.push(minPrice);
      countParams.push(minPrice);
    }

    if (maxPrice) {
      query += ' AND p.price <= ?';
      countQuery += ' AND p.price <= ?';
      params.push(maxPrice);
      countParams.push(maxPrice);
    }

    // Sorting
    const sortOptions = {
      newest: 'p.created_at DESC',
      'price-low': 'p.price ASC',
      'price-high': 'p.price DESC',
      rating: 'p.rating_avg DESC',
      name: 'p.name ASC',
    };
    query += ` ORDER BY ${sortOptions[sort] || 'p.created_at DESC'}`;

    // Pagination
    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [products] = await pool.execute(query, params);
    const [countResult] = await pool.execute(countQuery, countParams);
    const total = countResult[0].total;
    const totalPages = Math.ceil(total / limit);

    res.json({
      success: true,
      data: {
        products,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalProducts: total,
          hasNext: page < totalPages,
          hasPrev: page > 1,
        },
      },
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching products',
    });
  }
};

exports.getProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const [products] = await pool.execute(
      `SELECT p.*, c.name as category_name, u.first_name as seller_name, u.email as seller_email 
       FROM products p 
       LEFT JOIN categories c ON p.category_id = c.id 
       LEFT JOIN users u ON p.seller_id = u.id 
       WHERE p.id = ? AND p.is_active = TRUE`,
      [id]
    );

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Get reviews for this product
    const [reviews] = await pool.execute(
      `SELECT r.*, u.first_name, u.last_name 
       FROM reviews r 
       LEFT JOIN users u ON r.user_id = u.id 
       WHERE r.product_id = ? AND r.is_approved = TRUE 
       ORDER BY r.created_at DESC`,
      [id]
    );

    const product = products[0];
    product.reviews = reviews;

    res.json({
      success: true,
      data: { product },
    });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching product',
    });
  }
};

exports.getFeaturedProducts = async (req, res) => {
  try {
    const [products] = await pool.execute(
      `SELECT p.*, c.name as category_name 
       FROM products p 
       LEFT JOIN categories c ON p.category_id = c.id 
       WHERE p.featured = TRUE AND p.is_active = TRUE 
       ORDER BY p.created_at DESC 
       LIMIT 12`
    );

    res.json({
      success: true,
      data: { products },
    });
  } catch (error) {
    console.error('Get featured products error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching featured products',
    });
  }
};

exports.getBestProducts = async (req, res) => {
  try {
    const [products] = await pool.execute(
      `SELECT p.*, c.name as category_name 
       FROM products p 
       LEFT JOIN categories c ON p.category_id = c.id 
       WHERE p.is_active = TRUE 
       ORDER BY p.rating_avg DESC, p.review_count DESC 
       LIMIT 12`
    );

    res.json({
      success: true,
      data: { products },
    });
  } catch (error) {
    console.error('Get best products error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching best products',
    });
  }
};

exports.searchProducts = async (req, res) => {
  try {
    const {
      query,
      category,
      minPrice,
      maxPrice,
      sort = 'relevance',
    } = req.body;
    const { page = 1, limit = 12 } = req.query;
    const offset = (page - 1) * limit;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required',
      });
    }

    let sqlQuery = `
      SELECT p.*, c.name as category_name 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
      WHERE p.is_active = TRUE AND (
        p.name LIKE ? OR p.description LIKE ? OR c.name LIKE ?
      )
    `;
    let countQuery = `
      SELECT COUNT(*) as total 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
      WHERE p.is_active = TRUE AND (
        p.name LIKE ? OR p.description LIKE ? OR c.name LIKE ?
      )
    `;

    const searchTerm = `%${query}%`;
    const params = [searchTerm, searchTerm, searchTerm];
    const countParams = [searchTerm, searchTerm, searchTerm];

    // Additional filters
    if (category) {
      sqlQuery += ' AND p.category_id = ?';
      countQuery += ' AND p.category_id = ?';
      params.push(category);
      countParams.push(category);
    }

    if (minPrice) {
      sqlQuery += ' AND p.price >= ?';
      countQuery += ' AND p.price >= ?';
      params.push(minPrice);
      countParams.push(minPrice);
    }

    if (maxPrice) {
      sqlQuery += ' AND p.price <= ?';
      countQuery += ' AND p.price <= ?';
      params.push(maxPrice);
      countParams.push(maxPrice);
    }

    // Sorting
    const sortOptions = {
      relevance: 'p.rating_avg DESC, p.review_count DESC',
      newest: 'p.created_at DESC',
      'price-low': 'p.price ASC',
      'price-high': 'p.price DESC',
    };
    sqlQuery += ` ORDER BY ${sortOptions[sort] || 'p.rating_avg DESC, p.review_count DESC'}`;

    // Pagination
    sqlQuery += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [products] = await pool.execute(sqlQuery, params);
    const [countResult] = await pool.execute(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      success: true,
      data: {
        products,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalProducts: total,
          searchQuery: query,
        },
      },
    });
  } catch (error) {
    console.error('Search products error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while searching products',
    });
  }
};

exports.getProductsByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const { page = 1, limit = 12, sort = 'newest' } = req.query;
    const offset = (page - 1) * limit;

    // Check if category exists
    const [categories] = await pool.execute(
      'SELECT name FROM categories WHERE id = ? AND is_active = TRUE',
      [categoryId]
    );

    if (categories.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    const category = categories[0];

    let query = `
      SELECT p.*, c.name as category_name 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
      WHERE p.category_id = ? AND p.is_active = TRUE
    `;
    const params = [categoryId];

    // Sorting
    const sortOptions = {
      newest: 'p.created_at DESC',
      'price-low': 'p.price ASC',
      'price-high': 'p.price DESC',
      rating: 'p.rating_avg DESC',
    };
    query += ` ORDER BY ${sortOptions[sort] || 'p.created_at DESC'}`;

    // Pagination
    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [products] = await pool.execute(query, params);

    // Get total count
    const [countResult] = await pool.execute(
      'SELECT COUNT(*) as total FROM products WHERE category_id = ? AND is_active = TRUE',
      [categoryId]
    );
    const total = countResult[0].total;

    res.json({
      success: true,
      data: {
        category: category.name,
        products,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalProducts: total,
        },
      },
    });
  } catch (error) {
    console.error('Get products by category error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching category products',
    });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      sale_price,
      stock_quantity,
      category_id,
      images,
    } = req.body;
    const seller_id = req.user.id;

    // Validate required fields
    if (!name || !price || !category_id) {
      return res.status(400).json({
        success: false,
        message: 'Name, price, and category are required',
      });
    }

    const [result] = await pool.execute(
      `INSERT INTO products 
       (name, description, price, sale_price, stock_quantity, category_id, seller_id, images) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        description,
        price,
        sale_price,
        stock_quantity,
        category_id,
        seller_id,
        JSON.stringify(images || []),
      ]
    );

    // Get the created product
    const [products] = await pool.execute(
      `SELECT p.*, c.name as category_name 
       FROM products p 
       LEFT JOIN categories c ON p.category_id = c.id 
       WHERE p.id = ?`,
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: { product: products[0] },
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating product',
    });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      description,
      price,
      sale_price,
      stock_quantity,
      category_id,
      images,
      featured,
      is_active,
    } = req.body;
    const userId = req.user.id;
    const userRole = req.user.role;

    // Check if product exists and user has permission
    let productQuery = 'SELECT * FROM products WHERE id = ?';
    let queryParams = [id];

    if (userRole !== 'admin') {
      productQuery += ' AND seller_id = ?';
      queryParams.push(userId);
    }

    const [products] = await pool.execute(productQuery, queryParams);

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or access denied',
      });
    }

    // Update product
    const updateFields = [];
    const updateParams = [];

    if (name !== undefined) {
      updateFields.push('name = ?');
      updateParams.push(name);
    }
    if (description !== undefined) {
      updateFields.push('description = ?');
      updateParams.push(description);
    }
    if (price !== undefined) {
      updateFields.push('price = ?');
      updateParams.push(price);
    }
    if (sale_price !== undefined) {
      updateFields.push('sale_price = ?');
      updateParams.push(sale_price);
    }
    if (stock_quantity !== undefined) {
      updateFields.push('stock_quantity = ?');
      updateParams.push(stock_quantity);
    }
    if (category_id !== undefined) {
      updateFields.push('category_id = ?');
      updateParams.push(category_id);
    }
    if (images !== undefined) {
      updateFields.push('images = ?');
      updateParams.push(JSON.stringify(images));
    }

    // Only admin can update these fields
    if (userRole === 'admin') {
      if (featured !== undefined) {
        updateFields.push('featured = ?');
        updateParams.push(featured);
      }
      if (is_active !== undefined) {
        updateFields.push('is_active = ?');
        updateParams.push(is_active);
      }
    }

    updateFields.push('updated_at = CURRENT_TIMESTAMP');
    updateParams.push(id);

    if (updateFields.length > 0) {
      await pool.execute(
        `UPDATE products SET ${updateFields.join(', ')} WHERE id = ?`,
        updateParams
      );
    }

    // Get updated product
    const [updatedProducts] = await pool.execute(
      `SELECT p.*, c.name as category_name 
       FROM products p 
       LEFT JOIN categories c ON p.category_id = c.id 
       WHERE p.id = ?`,
      [id]
    );

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: { product: updatedProducts[0] },
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating product',
    });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    // Check if product exists and user has permission
    let productQuery = 'SELECT * FROM products WHERE id = ?';
    let queryParams = [id];

    if (userRole !== 'admin') {
      productQuery += ' AND seller_id = ?';
      queryParams.push(userId);
    }

    const [products] = await pool.execute(productQuery, queryParams);

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or access denied',
      });
    }

    // For admin: hard delete, for seller: soft delete
    if (userRole === 'admin') {
      await pool.execute('DELETE FROM products WHERE id = ?', [id]);
    } else {
      await pool.execute('UPDATE products SET is_active = FALSE WHERE id = ?', [
        id,
      ]);
    }

    res.json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting product',
    });
  }
};
