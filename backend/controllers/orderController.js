// backend/controllers/orderController.js
const { pool } = require('../config/database');

const generateOrderNumber = () => {
  const timestamp = Date.now().toString();
  const random = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, '0');
  return `ORD-${timestamp}-${random}`;
};

exports.getOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;
    const { page = 1, limit = 10, status } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT o.*, 
             COUNT(oi.id) as item_count,
             SUM(oi.quantity) as total_quantity
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
    `;
    let countQuery = 'SELECT COUNT(*) as total FROM orders o';
    const params = [];
    const countParams = [];

    if (userRole === 'buyer') {
      query += ' WHERE o.user_id = ?';
      countQuery += ' WHERE o.user_id = ?';
      params.push(userId);
      countParams.push(userId);
    } else if (userRole === 'seller') {
      query += `
        LEFT JOIN order_items oi2 ON o.id = oi2.order_id
        LEFT JOIN products p ON oi2.product_id = p.id
        WHERE p.seller_id = ?
      `;
      countQuery += `
        LEFT JOIN order_items oi2 ON o.id = oi2.order_id
        LEFT JOIN products p ON oi2.product_id = p.id
        WHERE p.seller_id = ?
      `;
      params.push(userId);
      countParams.push(userId);
    }

    if (status) {
      query += userRole === 'buyer' ? ' AND o.status = ?' : ' AND o.status = ?';
      countQuery +=
        userRole === 'buyer' ? ' AND o.status = ?' : ' AND o.status = ?';
      params.push(status);
      countParams.push(status);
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

exports.getOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    let query = `
      SELECT o.* 
      FROM orders o 
      WHERE o.id = ?
    `;
    const params = [id];

    if (userRole === 'buyer') {
      query += ' AND o.user_id = ?';
      params.push(userId);
    } else if (userRole === 'seller') {
      query += `
        AND EXISTS (
          SELECT 1 FROM order_items oi 
          JOIN products p ON oi.product_id = p.id 
          WHERE oi.order_id = o.id AND p.seller_id = ?
        )
      `;
      params.push(userId);
    }

    const [orders] = await pool.execute(query, params);

    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    const order = orders[0];

    // Get order items
    const [orderItems] = await pool.execute(
      `SELECT oi.*, p.name, p.images, p.seller_id, u.first_name as seller_name
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       LEFT JOIN users u ON p.seller_id = u.id
       WHERE oi.order_id = ?`,
      [id]
    );

    order.items = orderItems;

    res.json({
      success: true,
      data: { order },
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching order',
    });
  }
};

exports.createOrder = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const userId = req.user.id;
    const { items, shippingAddress, paymentMethod, couponCode } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'Order items are required',
      });
    }

    // Validate products and calculate total
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const [products] = await connection.execute(
        'SELECT id, price, sale_price, stock_quantity FROM products WHERE id = ? AND is_active = TRUE',
        [item.productId]
      );

      if (products.length === 0) {
        await connection.rollback();
        return res.status(400).json({
          success: false,
          message: `Product with ID ${item.productId} not found`,
        });
      }

      const product = products[0];

      if (product.stock_quantity < item.quantity) {
        await connection.rollback();
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for product ${item.productId}`,
        });
      }

      const finalPrice = product.sale_price || product.price;
      const itemTotal = finalPrice * item.quantity;
      subtotal += itemTotal;

      orderItems.push({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: finalPrice,
        totalPrice: itemTotal,
        product,
      });
    }

    // Apply coupon if provided
    let discount = 0;
    let coupon = null;

    if (couponCode) {
      const [coupons] = await connection.execute(
        `SELECT * FROM coupons 
         WHERE code = ? AND is_active = TRUE 
         AND valid_from <= NOW() AND valid_until >= NOW()
         AND (usage_limit IS NULL OR used_count < usage_limit)`,
        [couponCode]
      );

      if (coupons.length > 0) {
        coupon = coupons[0];

        if (subtotal >= coupon.min_order_amount) {
          if (coupon.discount_type === 'percentage') {
            discount = (subtotal * coupon.discount_value) / 100;
            if (
              coupon.max_discount_amount &&
              discount > coupon.max_discount_amount
            ) {
              discount = coupon.max_discount_amount;
            }
          } else {
            discount = coupon.discount_value;
          }
        }
      }
    }

    const shipping = 0; // Calculate based on location
    const tax = subtotal * 0.075; // 7.5% tax example
    const totalAmount = subtotal + shipping + tax - discount;

    // Create order
    const orderNumber = generateOrderNumber();
    const [orderResult] = await connection.execute(
      `INSERT INTO orders 
       (user_id, order_number, total_amount, shipping_address, payment_method) 
       VALUES (?, ?, ?, ?, ?)`,
      [
        userId,
        orderNumber,
        totalAmount,
        JSON.stringify(shippingAddress),
        paymentMethod,
      ]
    );

    const orderId = orderResult.insertId;

    // Create order items and update product stock
    for (const item of orderItems) {
      await connection.execute(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price, total_price)
         VALUES (?, ?, ?, ?, ?)`,
        [
          orderId,
          item.productId,
          item.quantity,
          item.unitPrice,
          item.totalPrice,
        ]
      );

      // Update product stock
      await connection.execute(
        'UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?',
        [item.quantity, item.productId]
      );
    }

    // Update coupon usage
    if (coupon) {
      await connection.execute(
        'UPDATE coupons SET used_count = used_count + 1 WHERE id = ?',
        [coupon.id]
      );
    }

    // Clear user's cart
    await connection.execute('DELETE FROM cart WHERE user_id = ?', [userId]);

    await connection.commit();

    // Get created order with items
    const [orders] = await pool.execute(
      `SELECT o.*, 
              COUNT(oi.id) as item_count,
              SUM(oi.quantity) as total_quantity
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       WHERE o.id = ?
       GROUP BY o.id`,
      [orderId]
    );

    const [orderItemsResult] = await pool.execute(
      `SELECT oi.*, p.name, p.images
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = ?`,
      [orderId]
    );

    const order = orders[0];
    order.items = orderItemsResult;

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: {
        order,
        summary: {
          subtotal,
          shipping,
          tax,
          discount,
          total: totalAmount,
        },
      },
    });
  } catch (error) {
    await connection.rollback();
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating order',
    });
  } finally {
    connection.release();
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = [
      'pending',
      'confirmed',
      'shipped',
      'delivered',
      'cancelled',
    ];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order status',
      });
    }

    const [result] = await pool.execute(
      'UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    res.json({
      success: true,
      message: 'Order status updated successfully',
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating order status',
    });
  }
};
