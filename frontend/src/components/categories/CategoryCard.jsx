// src/components/categories/CategoryCard.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const CategoryCard = ({ category }) => {
  return (
    <motion.div whileHover={{ scale: 1.05, y: -5 }} className="group">
      <Link
        to={`/category/${category.id}`}
        className="block bg-white rounded-2xl p-6 text-center shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100"
      >
        {/* Category Icon/Image */}
        <div className="w-20 h-20 bg-gradient-to-br from-african-sun to-african-sunset rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
          {category.image_url ? (
            <img
              src={category.image_url}
              alt={category.name}
              className="w-12 h-12 object-cover rounded-full"
            />
          ) : (
            <span className="text-white font-bold text-xl">
              {category.name.charAt(0)}
            </span>
          )}
        </div>

        {/* Category Name */}
        <h3 className="font-semibold text-gray-900 text-lg mb-2 group-hover:text-african-sun transition-colors">
          {category.name}
        </h3>

        {/* Product Count */}
        <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
          <span>{category.product_count || 0} products</span>
          <ArrowRight
            size={16}
            className="group-hover:translate-x-1 transition-transform"
          />
        </div>

        {/* Hover Effect Background */}
        <div className="absolute inset-0 bg-african-sun opacity-0 group-hover:opacity-5 rounded-2xl transition-opacity duration-300 pointer-events-none" />
      </Link>
    </motion.div>
  );
};

export default CategoryCard;
