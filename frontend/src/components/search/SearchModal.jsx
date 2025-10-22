// src/components/search/SearchModal.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Clock, TrendingUp } from 'lucide-react';
import { productsAPI } from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';

const SearchModal = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(false);

  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    if (debouncedQuery) {
      performSearch(debouncedQuery);
    } else {
      setResults([]);
    }
  }, [debouncedQuery]);

  useEffect(() => {
    // Load recent searches from localStorage
    const saved = localStorage.getItem('recentSearches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }

    // Load trending products
    loadTrendingProducts();
  }, []);

  const loadTrendingProducts = async () => {
    try {
      const response = await productsAPI.getBestProducts();
      setTrending(response.data.data.products.slice(0, 5));
    } catch (error) {
      console.error('Failed to load trending products:', error);
    }
  };

  const performSearch = async (searchQuery) => {
    setLoading(true);
    try {
      const response = await productsAPI.searchProducts({ query: searchQuery });
      setResults(response.data.data.products.slice(0, 6));

      // Save to recent searches
      if (searchQuery.trim() && !recentSearches.includes(searchQuery)) {
        const updated = [searchQuery, ...recentSearches.slice(0, 4)];
        setRecentSearches(updated);
        localStorage.setItem('recentSearches', JSON.stringify(updated));
      }
    } catch (error) {
      console.error('Search failed:', error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('recentSearches');
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-start justify-center pt-20 px-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: -20 }}
          className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Search Input */}
          <div className="relative p-4 border-b border-gray-200">
            <Search
              className="absolute left-6 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={20}
            />
            <input
              type="text"
              placeholder="Search for products, categories, brands..."
              className="w-full pl-12 pr-12 py-3 border-0 focus:ring-0 text-lg bg-gray-50 rounded-xl"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
            <button
              onClick={onClose}
              className="absolute right-6 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X size={20} />
            </button>
          </div>

          {/* Results */}
          <div className="max-h-96 overflow-y-auto custom-scrollbar">
            {loading && (
              <div className="p-8 text-center">
                <div className="loading-dots justify-center">
                  <div></div>
                  <div></div>
                  <div></div>
                </div>
                <p className="text-gray-500 mt-2">Searching...</p>
              </div>
            )}

            {!loading && query && results.length > 0 && (
              <div>
                <div className="p-4 bg-gray-50 border-b border-gray-200">
                  <h3 className="font-semibold text-gray-900">Products</h3>
                </div>
                {results.map((product) => (
                  <div
                    key={product.id}
                    className="p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => {
                      window.location.href = `/products/${product.id}`;
                      onClose();
                    }}
                  >
                    <div className="flex items-center space-x-4">
                      <img
                        src={product.images?.[0] || '/api/placeholder/80/80'}
                        alt={product.name}
                        className="w-12 h-12 object-cover rounded-lg"
                      />
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">
                          {product.name}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {product.category_name}
                        </p>
                      </div>
                      <div className="text-african-sun font-semibold">
                        ${product.sale_price || product.price}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loading && query && results.length === 0 && (
              <div className="p-8 text-center">
                <Search size={48} className="mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No results found
                </h3>
                <p className="text-gray-500">
                  Try different keywords or browse categories
                </p>
              </div>
            )}

            {!loading && !query && (
              <div>
                {/* Recent Searches */}
                {recentSearches.length > 0 && (
                  <div>
                    <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
                      <h3 className="font-semibold text-gray-900">
                        Recent Searches
                      </h3>
                      <button
                        onClick={clearRecentSearches}
                        className="text-sm text-african-sun hover:text-african-sunset"
                      >
                        Clear all
                      </button>
                    </div>
                    {recentSearches.map((search, index) => (
                      <div
                        key={index}
                        className="p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors flex items-center space-x-3"
                        onClick={() => setQuery(search)}
                      >
                        <Clock size={16} className="text-gray-400" />
                        <span className="text-gray-700">{search}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Trending Products */}
                {trending.length > 0 && (
                  <div>
                    <div className="p-4 bg-gray-50 border-b border-gray-200">
                      <h3 className="font-semibold text-gray-900 flex items-center space-x-2">
                        <TrendingUp size={16} />
                        <span>Trending Products</span>
                      </h3>
                    </div>
                    {trending.map((product) => (
                      <div
                        key={product.id}
                        className="p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
                        onClick={() => {
                          window.location.href = `/products/${product.id}`;
                          onClose();
                        }}
                      >
                        <div className="flex items-center space-x-4">
                          <img
                            src={
                              product.images?.[0] || '/api/placeholder/80/80'
                            }
                            alt={product.name}
                            className="w-12 h-12 object-cover rounded-lg"
                          />
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900">
                              {product.name}
                            </h4>
                            <p className="text-sm text-gray-500">
                              {product.category_name}
                            </p>
                          </div>
                          <div className="text-african-sun font-semibold">
                            ${product.sale_price || product.price}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Quick Categories */}
          <div className="p-4 bg-gray-50 border-t border-gray-200">
            <div className="flex flex-wrap gap-2">
              {['Phones', 'Fashion', 'Home', 'Electronics', 'Beauty'].map(
                (category) => (
                  <button
                    key={category}
                    onClick={() => setQuery(category)}
                    className="px-3 py-1 bg-white border border-gray-300 rounded-full text-sm text-gray-700 hover:border-african-sun hover:text-african-sun transition-colors"
                  >
                    {category}
                  </button>
                )
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default SearchModal;
