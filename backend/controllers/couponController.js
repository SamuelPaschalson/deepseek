// backend/controllers/couponController.js
const { pool } = require('../config/database');

exports.getCoupons = async (req, res) => {
  try {
    const { page = 1, limit = 10, active } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM coupons WHERE 1=1';
    let countQuery = 'SELECT COUNT(*) as total FROM coupons WHERE 1=1';
    const params = [];
    const countParams = [];

    if (active !== undefined) {
      query += ' AND is_active = ?';
      countQuery += ' AND is_active = ?';
      params.push(active === 'true');
      countParams.push(active === 'true');
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [coupons] = await pool.execute(query, params);
    const [countResult] = await pool.execute(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      success: true,
      data: {
        coupons,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalCoupons: total,
        },
      },
    });
  } catch (error) {
    console.error('Get coupons error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching coupons',
    });
  }
};

exports.validateCoupon = async (req, res) => {
  try {
    const { code, orderAmount = 0 } = req.query;

    if (!code) {
      return res.status(400).json({
        success: false,
        message: 'Coupon code is required',
      });
    }

    const [coupons] = await pool.execute(
      `SELECT * FROM coupons 
       WHERE code = ? AND is_active = TRUE 
       AND valid_from <= NOW() AND valid_until >= NOW()
       AND (usage_limit IS NULL OR used_count < usage_limit)`,
      [code]
    );

    if (coupons.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Invalid or expired coupon code',
      });
    }

    const coupon = coupons[0];

    if (orderAmount < coupon.min_order_amount) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount of ${coupon.min_order_amount} required for this coupon`,
      });
    }

    let discount = 0;
    if (coupon.discount_type === 'percentage') {
      discount = (orderAmount * coupon.discount_value) / 100;
      if (coupon.max_discount_amount && discount > coupon.max_discount_amount) {
        discount = coupon.max_discount_amount;
      }
    } else {
      discount = coupon.discount_value;
    }

    res.json({
      success: true,
      data: {
        coupon: {
          id: coupon.id,
          code: coupon.code,
          description: coupon.description,
          discount_type: coupon.discount_type,
          discount_value: coupon.discount_value,
          min_order_amount: coupon.min_order_amount,
          max_discount_amount: coupon.max_discount_amount,
        },
        discount,
        final_amount: orderAmount - discount,
      },
    });
  } catch (error) {
    console.error('Validate coupon error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while validating coupon',
    });
  }
};

exports.createCoupon = async (req, res) => {
  try {
    const {
      code,
      description,
      discount_type,
      discount_value,
      min_order_amount,
      max_discount_amount,
      usage_limit,
      valid_from,
      valid_until,
    } = req.body;

    if (!code || !discount_type || !discount_value) {
      return res.status(400).json({
        success: false,
        message: 'Code, discount type, and discount value are required',
      });
    }

    // Check if code already exists
    const [existingCoupons] = await pool.execute(
      'SELECT id FROM coupons WHERE code = ?',
      [code]
    );

    if (existingCoupons.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Coupon code already exists',
      });
    }

    const [result] = await pool.execute(
      `INSERT INTO coupons 
       (code, description, discount_type, discount_value, min_order_amount, max_discount_amount, usage_limit, valid_from, valid_until) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        code,
        description,
        discount_type,
        discount_value,
        min_order_amount || 0,
        max_discount_amount,
        usage_limit,
        valid_from,
        valid_until,
      ]
    );

    const [coupons] = await pool.execute('SELECT * FROM coupons WHERE id = ?', [
      result.insertId,
    ]);

    res.status(201).json({
      success: true,
      message: 'Coupon created successfully',
      data: { coupon: coupons[0] },
    });
  } catch (error) {
    console.error('Create coupon error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating coupon',
    });
  }
};

exports.updateCoupon = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      code,
      description,
      discount_type,
      discount_value,
      min_order_amount,
      max_discount_amount,
      usage_limit,
      valid_from,
      valid_until,
      is_active,
    } = req.body;

    // Check if coupon exists
    const [coupons] = await pool.execute('SELECT * FROM coupons WHERE id = ?', [
      id,
    ]);

    if (coupons.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Coupon not found',
      });
    }

    // Check if new code already exists (if changing code)
    if (code && code !== coupons[0].code) {
      const [existingCoupons] = await pool.execute(
        'SELECT id FROM coupons WHERE code = ? AND id != ?',
        [code, id]
      );

      if (existingCoupons.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Coupon code already exists',
        });
      }
    }

    await pool.execute(
      `UPDATE coupons 
       SET code = ?, description = ?, discount_type = ?, discount_value = ?, 
           min_order_amount = ?, max_discount_amount = ?, usage_limit = ?,
           valid_from = ?, valid_until = ?, is_active = ?
       WHERE id = ?`,
      [
        code,
        description,
        discount_type,
        discount_value,
        min_order_amount,
        max_discount_amount,
        usage_limit,
        valid_from,
        valid_until,
        is_active,
        id,
      ]
    );

    const [updatedCoupons] = await pool.execute(
      'SELECT * FROM coupons WHERE id = ?',
      [id]
    );

    res.json({
      success: true,
      message: 'Coupon updated successfully',
      data: { coupon: updatedCoupons[0] },
    });
  } catch (error) {
    console.error('Update coupon error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating coupon',
    });
  }
};

exports.deleteCoupon = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.execute('DELETE FROM coupons WHERE id = ?', [
      id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Coupon not found',
      });
    }

    res.json({
      success: true,
      message: 'Coupon deleted successfully',
    });
  } catch (error) {
    console.error('Delete coupon error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting coupon',
    });
  }
};
