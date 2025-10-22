// src/pages/Wishlist.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingCart, Trash2, ArrowRight } from 'lucide-react';
import { useWishlist } from '../contexts/WishlistContext';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import ProductCard from '../components/products/ProductCard';
import toast from 'react-hot-toast';

const Wishlist = () => {
  const { wishlist, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  const handleAddToCart = async (productId) => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      return;
    }

    const result = await addToCart(productId, 1);
    if (result.success) {
      toast.success('Product added to cart!');
    } else {
      toast.error(result.message);
    }
  };

  const handleRemoveFromWishlist = async (productId) => {
    const result = await removeFromWishlist(productId);
    if (result.success) {
      toast.success('Removed from wishlist');
    } else {
      toast.error(result.message);
    }
  };

  const handleMoveAllToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      return;
    }

    let successCount = 0;
    for (const item of wishlist) {
      const result = await addToCart(item.product_id, 1);
      if (result.success) {
        successCount++;
      }
    }

    if (successCount > 0) {
      toast.success(`Added ${successCount} items to cart!`);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12">
        <div className="text-center max-w-md mx-auto px-4">
          <Heart size={64} className="mx-auto text-gray-400 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Please Sign In
          </h2>
          <p className="text-gray-600 mb-8">
            You need to be signed in to view your wishlist.
          </p>
          <Link to="/login" className="btn-primary inline-flex items-center">
            Sign In
            <ArrowRight size={20} className="ml-2" />
          </Link>
        </div>
      </div>
    );
  }

  if (wishlist.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Heart size={64} className="mx-auto text-gray-400 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Your wishlist is empty
          </h2>
          <p className="text-gray-600 mb-8">
            Save items you love to your wishlist for later.
          </p>
          <Link to="/products" className="btn-primary inline-flex items-center">
            Start Shopping
            <ArrowRight size={20} className="ml-2" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Wishlist</h1>
            <p className="text-gray-600 mt-2">
              {wishlist.length} item{wishlist.length !== 1 ? 's' : ''} saved for
              later
            </p>
          </div>

          {wishlist.length > 0 && (
            <button
              onClick={handleMoveAllToCart}
              className="btn-secondary inline-flex items-center"
            >
              <ShoppingCart size={20} className="mr-2" />
              Add All to Cart
            </button>
          )}
        </div>

        {/* Wishlist Items */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {wishlist.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="relative"
            >
              <ProductCard product={item} />

              {/* Action Buttons */}
              <div className="absolute top-3 right-3 flex flex-col space-y-2">
                <button
                  onClick={() => handleRemoveFromWishlist(item.product_id)}
                  className="p-2 bg-white rounded-full shadow-lg text-red-600 hover:bg-red-50 transition-colors"
                  title="Remove from wishlist"
                >
                  <Trash2 size={16} />
                </button>

                <button
                  onClick={() => handleAddToCart(item.product_id)}
                  className="p-2 bg-white rounded-full shadow-lg text-african-sun hover:bg-african-sun/10 transition-colors"
                  title="Add to cart"
                >
                  <ShoppingCart size={16} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Recently Viewed Suggestion */}
        <div className="mt-16">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900">
              You Might Also Like
            </h2>
            <Link
              to="/products"
              className="text-african-sun hover:text-african-sunset font-semibold flex items-center"
            >
              View All
              <ArrowRight size={20} className="ml-2" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* This would typically be populated with recommended products */}
            {wishlist.slice(0, 4).map((item, index) => (
              <ProductCard key={`recommended-${index}`} product={item} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Wishlist;
