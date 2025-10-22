// backend/routes/products.js
const express = require('express');
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getFeaturedProducts,
  getBestProducts,
  searchProducts,
  getProductsByCategory,
} = require('../controllers/productController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/', getProducts);
router.get('/featured', getFeaturedProducts);
router.get('/best', getBestProducts);
router.get('/category/:categoryId', getProductsByCategory);
router.post('/search', searchProducts);
router.get('/:id', getProduct);

// Protected routes (seller/admin)
router.post('/', authenticate, authorize('seller', 'admin'), createProduct);
router.put('/:id', authenticate, authorize('seller', 'admin'), updateProduct);
router.delete(
  '/:id',
  authenticate,
  authorize('seller', 'admin'),
  deleteProduct
);

module.exports = router;
