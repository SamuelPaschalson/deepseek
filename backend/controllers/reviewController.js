// backend/controllers/reviewController.js
const { pool } = require('../config/database');

exports.getProductReviews = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    // Check if product exists
    const [products] = await pool.execute(
      'SELECT id FROM products WHERE id = ? AND is_active = TRUE',
      [id]
    );

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    const [reviews] = await pool.execute(
      `SELECT r.*, u.first_name, u.last_name 
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.product_id = ? AND r.is_approved = TRUE
       ORDER BY r.created_at DESC
       LIMIT ? OFFSET ?`,
      [id, parseInt(limit), offset]
    );

    const [countResult] = await pool.execute(
      'SELECT COUNT(*) as total FROM reviews WHERE product_id = ? AND is_approved = TRUE',
      [id]
    );

    const [ratingStats] = await pool.execute(
      `SELECT 
         COUNT(*) as total_reviews,
         AVG(rating) as average_rating,
         COUNT(CASE WHEN rating = 5 THEN 1 END) as five_star,
         COUNT(CASE WHEN rating = 4 THEN 1 END) as four_star,
         COUNT(CASE WHEN rating = 3 THEN 1 END) as three_star,
         COUNT(CASE WHEN rating = 2 THEN 1 END) as two_star,
         COUNT(CASE WHEN rating = 1 THEN 1 END) as one_star
       FROM reviews 
       WHERE product_id = ? AND is_approved = TRUE`,
      [id]
    );

    res.json({
      success: true,
      data: {
        reviews,
        stats: ratingStats[0],
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(countResult[0].total / limit),
          totalReviews: countResult[0].total,
        },
      },
    });
  } catch (error) {
    console.error('Get product reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching reviews',
    });
  }
};

exports.createReview = async (req, res) => {
  try {
    const userId = req.user.id;
    const productId = req.params.id;
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Valid rating between 1-5 is required',
      });
    }

    // Check if product exists
    const [products] = await pool.execute(
      'SELECT id FROM products WHERE id = ? AND is_active = TRUE',
      [productId]
    );

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Check if user has purchased this product
    const [purchases] = await pool.execute(
      `SELECT 1 FROM order_items oi
       JOIN orders o ON oi.order_id = o.id
       WHERE o.user_id = ? AND oi.product_id = ? AND o.status = 'delivered'`,
      [userId, productId]
    );

    if (purchases.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'You can only review products you have purchased',
      });
    }

    // Check if user already reviewed this product
    const [existingReviews] = await pool.execute(
      'SELECT id FROM reviews WHERE user_id = ? AND product_id = ?',
      [userId, productId]
    );

    if (existingReviews.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this product',
      });
    }

    await pool.execute(
      'INSERT INTO reviews (user_id, product_id, rating, comment) VALUES (?, ?, ?, ?)',
      [userId, productId, rating, comment]
    );

    // Update product rating stats
    await updateProductRating(productId);

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
    });
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating review',
    });
  }
};

exports.updateReview = async (req, res) => {
  try {
    const userId = req.user.id;
    const reviewId = req.params.id;
    const { rating, comment } = req.body;

    // Check if review exists and belongs to user
    const [reviews] = await pool.execute(
      'SELECT * FROM reviews WHERE id = ? AND user_id = ?',
      [reviewId, userId]
    );

    if (reviews.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Review not found',
      });
    }

    const review = reviews[0];

    await pool.execute(
      'UPDATE reviews SET rating = ?, comment = ?, created_at = CURRENT_TIMESTAMP WHERE id = ?',
      [rating || review.rating, comment || review.comment, reviewId]
    );

    // Update product rating stats
    await updateProductRating(review.product_id);

    res.json({
      success: true,
      message: 'Review updated successfully',
    });
  } catch (error) {
    console.error('Update review error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating review',
    });
  }
};

exports.deleteReview = async (req, res) => {
  try {
    const userId = req.user.id;
    const reviewId = req.params.id;

    // Check if review exists and belongs to user
    const [reviews] = await pool.execute(
      'SELECT product_id FROM reviews WHERE id = ? AND user_id = ?',
      [reviewId, userId]
    );

    if (reviews.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Review not found',
      });
    }

    const productId = reviews[0].product_id;

    await pool.execute('DELETE FROM reviews WHERE id = ?', [reviewId]);

    // Update product rating stats
    await updateProductRating(productId);

    res.json({
      success: true,
      message: 'Review deleted successfully',
    });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting review',
    });
  }
};

// Helper function to update product rating stats
async function updateProductRating(productId) {
  const [stats] = await pool.execute(
    `SELECT 
       COUNT(*) as review_count,
       AVG(rating) as average_rating
     FROM reviews 
     WHERE product_id = ? AND is_approved = TRUE`,
    [productId]
  );

  if (stats.length > 0) {
    const { review_count, average_rating } = stats[0];
    await pool.execute(
      'UPDATE products SET review_count = ?, rating_avg = ? WHERE id = ?',
      [review_count, average_rating || 0, productId]
    );
  }
}
