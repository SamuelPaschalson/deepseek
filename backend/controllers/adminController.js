// backend/controllers/adminController.js
const { pool } = require('../config/database');

exports.getDashboardStats = async (req, res) => {
  try {
    // Get total counts
    const [userStats] = await pool.execute(
      `SELECT 
         COUNT(*) as total_users,
         COUNT(CASE WHEN role = 'buyer' THEN 1 END) as total_buyers,
         COUNT(CASE WHEN role = 'seller' THEN 1 END) as total_sellers,
         COUNT(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 END) as new_users_30d
       FROM users`
    );

    const [productStats] = await pool.execute(
      `SELECT 
         COUNT(*) as total_products,
         COUNT(CASE WHEN is_active = TRUE THEN 1 END) as active_products,
         COUNT(CASE WHEN featured = TRUE THEN 1 END) as featured_products,
         COUNT(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 END) as new_products_30d
       FROM products`
    );

    const [orderStats] = await pool.execute(
      `SELECT 
         COUNT(*) as total_orders,
         SUM(total_amount) as total_revenue,
         COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_orders,
         COUNT(CASE WHEN status = 'delivered' THEN 1 END) as delivered_orders,
         COUNT(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 END) as new_orders_30d,
         SUM(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN total_amount ELSE 0 END) as revenue_30d
       FROM orders`
    );

    const [categoryStats] = await pool.execute(
      `SELECT c.name, COUNT(p.id) as product_count
       FROM categories c
       LEFT JOIN products p ON c.id = p.category_id AND p.is_active = TRUE
       GROUP BY c.id, c.name
       ORDER BY product_count DESC
       LIMIT 10`
    );

    // Recent activities
    const [recentOrders] = await pool.execute(
      `SELECT o.*, u.first_name, u.last_name 
       FROM orders o
       JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC
       LIMIT 5`
    );

    const [recentProducts] = await pool.execute(
      `SELECT p.*, u.first_name as seller_name 
       FROM products p
       JOIN users u ON p.seller_id = u.id
       ORDER BY p.created_at DESC
       LIMIT 5`
    );

    res.json({
      success: true,
      data: {
        stats: {
          users: userStats[0],
          products: productStats[0],
          orders: orderStats[0],
        },
        topCategories: categoryStats,
        recentActivities: {
          orders: recentOrders,
          products: recentProducts,
        },
      },
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching dashboard stats',
    });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, role, search } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT id, email, first_name, last_name, phone, role, is_verified, created_at
      FROM users
      WHERE 1=1
    `;
    let countQuery = 'SELECT COUNT(*) as total FROM users WHERE 1=1';
    const params = [];
    const countParams = [];

    if (role) {
      query += ' AND role = ?';
      countQuery += ' AND role = ?';
      params.push(role);
      countParams.push(role);
    }

    if (search) {
      const searchTerm = `%${search}%`;
      query += ' AND (email LIKE ? OR first_name LIKE ? OR last_name LIKE ?)';
      countQuery +=
        ' AND (email LIKE ? OR first_name LIKE ? OR last_name LIKE ?)';
      params.push(searchTerm, searchTerm, searchTerm);
      countParams.push(searchTerm, searchTerm, searchTerm);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [users] = await pool.execute(query, params);
    const [countResult] = await pool.execute(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalUsers: total,
        },
      },
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching users',
    });
  }
};

exports.getProducts = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, search, seller } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT p.*, u.first_name as seller_name, u.email as seller_email, c.name as category_name
      FROM products p
      LEFT JOIN users u ON p.seller_id = u.id
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `;
    let countQuery = `
      SELECT COUNT(*) as total
      FROM products p
      LEFT JOIN users u ON p.seller_id = u.id
      WHERE 1=1
    `;
    const params = [];
    const countParams = [];

    if (status === 'active') {
      query += ' AND p.is_active = TRUE';
      countQuery += ' AND p.is_active = TRUE';
    } else if (status === 'inactive') {
      query += ' AND p.is_active = FALSE';
      countQuery += ' AND p.is_active = FALSE';
    }

    if (seller) {
      query += ' AND p.seller_id = ?';
      countQuery += ' AND p.seller_id = ?';
      params.push(seller);
      countParams.push(seller);
    }

    if (search) {
      const searchTerm = `%${search}%`;
      query += ' AND (p.name LIKE ? OR p.description LIKE ?)';
      countQuery += ' AND (p.name LIKE ? OR p.description LIKE ?)';
      params.push(searchTerm, searchTerm);
      countParams.push(searchTerm, searchTerm);
    }

    query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [products] = await pool.execute(query, params);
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

exports.getOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, search } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT o.*, u.first_name, u.last_name, u.email,
             COUNT(oi.id) as item_count,
             SUM(oi.quantity) as total_quantity
      FROM orders o
      JOIN users u ON o.user_id = u.id
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE 1=1
    `;
    let countQuery = 'SELECT COUNT(*) as total FROM orders o WHERE 1=1';
    const params = [];
    const countParams = [];

    if (status) {
      query += ' AND o.status = ?';
      countQuery += ' AND o.status = ?';
      params.push(status);
      countParams.push(status);
    }

    if (search) {
      const searchTerm = `%${search}%`;
      query +=
        ' AND (o.order_number LIKE ? OR u.first_name LIKE ? OR u.last_name LIKE ? OR u.email LIKE ?)';
      countQuery +=
        ' AND (o.order_number LIKE ? OR u.first_name LIKE ? OR u.last_name LIKE ? OR u.email LIKE ?)';
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
      countParams.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    query += ' GROUP BY o.id ORDER BY o.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [orders] = await pool.execute(query, params);
    const [countResult] = await pool.execute(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalOrders: total,
        },
      },
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching orders',
    });
  }
};

exports.updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const validRoles = ['buyer', 'seller', 'admin'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role',
      });
    }

    const [result] = await pool.execute(
      'UPDATE users SET role = ? WHERE id = ?',
      [role, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      message: 'User role updated successfully',
    });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating user role',
    });
  }
};

exports.updateProductStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_active, featured } = req.body;

    const updateFields = [];
    const updateParams = [];

    if (is_active !== undefined) {
      updateFields.push('is_active = ?');
      updateParams.push(is_active);
    }

    if (featured !== undefined) {
      updateFields.push('featured = ?');
      updateParams.push(featured);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update',
      });
    }

    updateParams.push(id);

    const [result] = await pool.execute(
      `UPDATE products SET ${updateFields.join(', ')} WHERE id = ?`,
      updateParams
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.json({
      success: true,
      message: 'Product status updated successfully',
    });
  } catch (error) {
    console.error('Update product status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating product status',
    });
  }
};
