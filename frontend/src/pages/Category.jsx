// src/pages/Category.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { categoriesAPI, productsAPI } from '../services/api';
import ProductCard from '../components/products/ProductCard';

const Category = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const sort = searchParams.get('sort') || 'newest';

  useEffect(() => {
    fetchCategoryData();
  }, [id, sort]);

  const fetchCategoryData = async () => {
    try {
      setLoading(true);
      const [categoryResponse, productsResponse] = await Promise.all([
        categoriesAPI.getCategory(id),
        productsAPI.getProductsByCategory(id, { sort }),
      ]);

      setCategory(categoryResponse.data.data.category);
      setProducts(productsResponse.data.data.products);
      setSubcategories(categoryResponse.data.data.subcategories || []);
    } catch (error) {
      console.error('Failed to fetch category data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, index) => (
                <div key={index} className="card-african animate-pulse">
                  <div className="h-48 bg-gray-200 rounded-t-2xl"></div>
                  <div className="p-4">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2 mb-4"></div>
                    <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Category Not Found
          </h2>
          <p className="text-gray-600 mb-8">
            The category you're looking for doesn't exist.
          </p>
          <a href="/products" className="btn-primary">
            Browse All Products
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Category Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              {category.name}
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              {category.description ||
                `Discover the best ${category.name} products from African artisans and sellers.`}
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Subcategories */}
        {subcategories.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-12"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Subcategories
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {subcategories.map((subcategory, index) => (
                <motion.div
                  key={subcategory.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 + index * 0.05 }}
                >
                  <a
                    href={`/category/${subcategory.id}`}
                    className="block bg-white rounded-2xl p-6 text-center shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 border border-gray-100"
                  >
                    <div className="w-16 h-16 bg-african-sun/10 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-african-sun font-bold text-lg">
                        {subcategory.name.charAt(0)}
                      </span>
                    </div>
                    <h3 className="font-semibold text-gray-900 text-sm">
                      {subcategory.name}
                    </h3>
                  </a>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Products Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900">
              All Products ({products.length})
            </h2>

            <select
              value={sort}
              onChange={(e) =>
                (window.location.search = `?sort=${e.target.value}`)
              }
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-african-sun focus:border-african-sun"
            >
              <option value="newest">Newest First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>

          {products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.05 }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-gray-400 text-2xl">📦</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No products found
              </h3>
              <p className="text-gray-600">
                There are no products available in this category yet.
              </p>
            </div>
          )}
        </motion.div>

        {/* Category Description */}
        {category.description && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-16 bg-white rounded-2xl shadow-lg p-8"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              About {category.name}
            </h2>
            <div className="prose max-w-none text-gray-600 leading-relaxed">
              <p>{category.description}</p>

              <div className="grid md:grid-cols-2 gap-8 mt-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Why Choose Our {category.name}?
                  </h3>
                  <ul className="space-y-2 text-gray-600">
                    <li>• Authentic African craftsmanship</li>
                    <li>• Premium quality materials</li>
                    <li>• Direct from African artisans</li>
                    <li>• Sustainable and ethical production</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Care & Maintenance
                  </h3>
                  <ul className="space-y-2 text-gray-600">
                    <li>• Handcrafted with attention to detail</li>
                    <li>• Made to last for generations</li>
                    <li>• Unique and one-of-a-kind pieces</li>
                    <li>• Supports local communities</li>
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Category;
