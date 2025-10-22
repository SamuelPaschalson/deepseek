// src/components/reviews/ReviewSection.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, User } from 'lucide-react';
import { reviewsAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import ReviewForm from './ReviewForm';
import toast from 'react-hot-toast';

const ReviewSection = ({ product }) => {
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    fetchReviews();
  }, [product.id]);

  const fetchReviews = async () => {
    try {
      const response = await reviewsAPI.getProductReviews(product.id);
      setReviews(response.data.data.reviews);
      setStats(response.data.data.stats);
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const hasPurchasedProduct = true; // This would come from order history

  const canReview =
    isAuthenticated &&
    hasPurchasedProduct &&
    !reviews.some((review) => review.user_id === user.id);

  const ratingDistribution = [
    { stars: 5, count: stats?.five_star || 0 },
    { stars: 4, count: stats?.four_star || 0 },
    { stars: 3, count: stats?.three_star || 0 },
    { stars: 2, count: stats?.two_star || 0 },
    { stars: 1, count: stats?.one_star || 0 },
  ];

  const totalReviews = stats?.total_reviews || 0;

  return (
    <div className="space-y-8">
      {/* Review Summary */}
      <div className="grid md:grid-cols-2 gap-8">
        {/* Average Rating */}
        <div className="text-center bg-gray-50 rounded-2xl p-6">
          <div className="text-5xl font-bold text-gray-900 mb-2">
            {stats?.average_rating?.toFixed(1) || '0.0'}
          </div>
          <div className="flex justify-center mb-2">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                size={20}
                className={`${
                  i < Math.floor(stats?.average_rating || 0)
                    ? 'text-african-gold fill-current'
                    : 'text-gray-300'
                }`}
              />
            ))}
          </div>
          <div className="text-gray-600">
            Based on {totalReviews} review{totalReviews !== 1 ? 's' : ''}
          </div>
        </div>

        {/* Rating Distribution */}
        <div className="space-y-3">
          {ratingDistribution.map((item) => (
            <div key={item.stars} className="flex items-center space-x-3">
              <div className="flex items-center space-x-1 w-16">
                <span className="text-sm text-gray-600 w-4">{item.stars}</span>
                <Star size={16} className="text-african-gold fill-current" />
              </div>
              <div className="flex-1 bg-gray-200 rounded-full h-2">
                <div
                  className="bg-african-gold h-2 rounded-full"
                  style={{
                    width:
                      totalReviews > 0
                        ? `${(item.count / totalReviews) * 100}%`
                        : '0%',
                  }}
                ></div>
              </div>
              <span className="text-sm text-gray-600 w-8">{item.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Add Review Button */}
      {canReview && (
        <div className="text-center">
          <button onClick={() => setShowForm(true)} className="btn-outline">
            Write a Review
          </button>
        </div>
      )}

      {/* Review Form */}
      {showForm && (
        <ReviewForm
          productId={product.id}
          onSuccess={() => {
            setShowForm(false);
            fetchReviews();
            toast.success('Review submitted successfully!');
          }}
          onCancel={() => setShowForm(false)}
        />
      )}

      {/* Reviews List */}
      <div className="space-y-6">
        {loading ? (
          [...Array(3)].map((_, index) => (
            <div key={index} className="bg-white rounded-2xl p-6 animate-pulse">
              <div className="flex items-center space-x-4 mb-4">
                <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-32"></div>
                  <div className="h-3 bg-gray-200 rounded w-24"></div>
                </div>
              </div>
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))
        ) : reviews.length > 0 ? (
          reviews.map((review) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-african-sun rounded-full flex items-center justify-center">
                    <User size={20} className="text-white" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">
                      {review.first_name} {review.last_name}
                    </h4>
                    <div className="flex items-center space-x-1">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={16}
                            className={`${
                              i < review.rating
                                ? 'text-african-gold fill-current'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-sm text-gray-500">
                        {new Date(review.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {review.comment && (
                <p className="text-gray-600 leading-relaxed">
                  {review.comment}
                </p>
              )}
            </motion.div>
          ))
        ) : (
          <div className="text-center py-12">
            <Star size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No Reviews Yet
            </h3>
            <p className="text-gray-600">
              Be the first to review this product!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewSection;
