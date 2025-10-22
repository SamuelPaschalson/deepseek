// backend/controllers/newsletterController.js
const { pool } = require('../config/database');

exports.subscribe = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required',
      });
    }

    // Check if already subscribed
    const [existingSubscriptions] = await pool.execute(
      'SELECT * FROM newsletter_subscriptions WHERE email = ?',
      [email]
    );

    if (existingSubscriptions.length > 0) {
      const subscription = existingSubscriptions[0];

      if (subscription.is_active) {
        return res.status(400).json({
          success: false,
          message: 'Email is already subscribed to newsletter',
        });
      } else {
        // Reactivate subscription
        await pool.execute(
          'UPDATE newsletter_subscriptions SET is_active = TRUE WHERE email = ?',
          [email]
        );

        return res.json({
          success: true,
          message: 'Successfully resubscribed to newsletter',
        });
      }
    }

    // Create new subscription
    await pool.execute(
      'INSERT INTO newsletter_subscriptions (email) VALUES (?)',
      [email]
    );

    res.status(201).json({
      success: true,
      message: 'Successfully subscribed to newsletter',
    });
  } catch (error) {
    console.error('Newsletter subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while subscribing to newsletter',
    });
  }
};

exports.unsubscribe = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required',
      });
    }

    const [result] = await pool.execute(
      'UPDATE newsletter_subscriptions SET is_active = FALSE WHERE email = ?',
      [email]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Email not found in newsletter subscriptions',
      });
    }

    res.json({
      success: true,
      message: 'Successfully unsubscribed from newsletter',
    });
  } catch (error) {
    console.error('Newsletter unsubscribe error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while unsubscribing from newsletter',
    });
  }
};
