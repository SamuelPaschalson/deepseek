// src/components/products/ProductFilters.jsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Filter } from 'lucide-react';

const ProductFilters = ({
  categories,
  currentFilters,
  onFilterChange,
  onClearFilters,
}) => {
  const [priceRange, setPriceRange] = useState({
    min: currentFilters.minPrice || '',
    max: currentFilters.maxPrice || '',
  });

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'price-low', label: 'Price: Low to High' },
    { value: 'price-high', label: 'Price: High to Low' },
    { value: 'rating', label: 'Highest Rated' },
    { value: 'name', label: 'Name: A to Z' },
  ];

  const handlePriceChange = (type, value) => {
    const newRange = {
      ...priceRange,
      [type]: value,
    };
    setPriceRange(newRange);

    // Apply price filter after a short delay
    setTimeout(() => {
      onFilterChange({
        minPrice: newRange.min,
        maxPrice: newRange.max,
      });
    }, 500);
  };

  const activeFiltersCount = [
    currentFilters.category,
    currentFilters.minPrice,
    currentFilters.maxPrice,
  ].filter(Boolean).length;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-white rounded-2xl shadow-lg p-6 sticky top-8"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Filter size={20} className="text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
        </div>
        {activeFiltersCount > 0 && (
          <button
            onClick={onClearFilters}
            className="text-sm text-african-sun hover:text-african-sunset font-medium"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Sort By */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-900 mb-3">Sort By</h4>
        <div className="space-y-2">
          {sortOptions.map((option) => (
            <label key={option.value} className="flex items-center">
              <input
                type="radio"
                name="sort"
                value={option.value}
                checked={currentFilters.sort === option.value}
                onChange={(e) => onFilterChange({ sort: e.target.value })}
                className="h-4 w-4 text-african-sun focus:ring-african-sun border-gray-300"
              />
              <span className="ml-2 text-sm text-gray-700">{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Categories */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-900 mb-3">Categories</h4>
        <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
          <label className="flex items-center">
            <input
              type="radio"
              name="category"
              value=""
              checked={!currentFilters.category}
              onChange={(e) => onFilterChange({ category: e.target.value })}
              className="h-4 w-4 text-african-sun focus:ring-african-sun border-gray-300"
            />
            <span className="ml-2 text-sm text-gray-700">All Categories</span>
          </label>
          {categories.map((category) => (
            <label key={category.id} className="flex items-center">
              <input
                type="radio"
                name="category"
                value={category.id}
                checked={currentFilters.category == category.id}
                onChange={(e) => onFilterChange({ category: e.target.value })}
                className="h-4 w-4 text-african-sun focus:ring-african-sun border-gray-300"
              />
              <span className="ml-2 text-sm text-gray-700">
                {category.name}
                <span className="text-gray-500 ml-1">
                  ({category.product_count})
                </span>
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-900 mb-3">Price Range</h4>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="minPrice"
                className="block text-xs text-gray-500 mb-1"
              >
                Min Price ($)
              </label>
              <input
                type="number"
                id="minPrice"
                placeholder="0"
                value={priceRange.min}
                onChange={(e) => handlePriceChange('min', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-african-sun focus:border-african-sun"
              />
            </div>
            <div>
              <label
                htmlFor="maxPrice"
                className="block text-xs text-gray-500 mb-1"
              >
                Max Price ($)
              </label>
              <input
                type="number"
                id="maxPrice"
                placeholder="1000"
                value={priceRange.max}
                onChange={(e) => handlePriceChange('max', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-african-sun focus:border-african-sun"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Active Filters Badge */}
      {activeFiltersCount > 0 && (
        <div className="p-3 bg-african-sun/5 border border-african-sun/20 rounded-lg">
          <p className="text-sm text-african-sun text-center">
            {activeFiltersCount} active filter
            {activeFiltersCount !== 1 ? 's' : ''}
          </p>
        </div>
      )}
    </motion.div>
  );
};

export default ProductFilters;
