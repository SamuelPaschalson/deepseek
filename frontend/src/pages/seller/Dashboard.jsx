// src/pages/seller/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Package,
  TrendingUp,
  Users,
  DollarSign,
  Plus,
  Edit3,
  BarChart3,
  Settings,
} from 'lucide-react';
import { productsAPI, ordersAPI } from '../../services/api';
import ProductList from './ProductList';
import ProductForm from './ProductForm';
import SalesAnalytics from './SalesAnalytics';

const SellerDashboard = () => {
  const location = useLocation();
  const [stats, setStats] = useState({
    totalProducts: 0,
    activeProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      // In a real app, you'd have seller-specific API endpoints
      const [productsResponse, ordersResponse] = await Promise.all([
        productsAPI.getProducts({ seller: 'current' }),
        ordersAPI.getOrders(),
      ]);

      const products = productsResponse.data.data.products;
      const orders = ordersResponse.data.data.orders;

      const totalRevenue = orders.reduce(
        (sum, order) => sum + parseFloat(order.total_amount),
        0
      );

      setStats({
        totalProducts: products.length,
        activeProducts: products.filter((p) => p.is_active).length,
        totalOrders: orders.length,
        totalRevenue,
      });
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const navigation = [
    { name: 'Overview', href: '/seller', icon: BarChart3 },
    { name: 'Products', href: '/seller/products', icon: Package },
    { name: 'Analytics', href: '/seller/analytics', icon: TrendingUp },
    { name: 'Settings', href: '/seller/settings', icon: Settings },
  ];

  const isActive = (path) => {
    if (path === '/seller') {
      return location.pathname === '/seller';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-lg z-40">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center space-x-3 p-6 border-b border-gray-200">
            <div className="w-10 h-10 bg-african-sunset rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">S</span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">Seller Center</h1>
              <p className="text-sm text-gray-600">Manage your store</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
                    isActive(item.href)
                      ? 'bg-african-sun text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon size={20} />
                  <span className="font-medium">{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Add Product Button */}
          <div className="p-4 border-t border-gray-200">
            <Link
              to="/seller/products/new"
              className="w-full btn-primary inline-flex items-center justify-center"
            >
              <Plus size={20} className="mr-2" />
              Add Product
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="pl-64">
        <Routes>
          <Route
            path="/"
            element={<DashboardHome stats={stats} loading={loading} />}
          />
          <Route path="/products" element={<ProductList />} />
          <Route path="/products/new" element={<ProductForm />} />
          <Route path="/products/edit/:id" element={<ProductForm />} />
          <Route path="/analytics" element={<SalesAnalytics />} />
          <Route path="/settings" element={<SellerSettings />} />
        </Routes>
      </div>
    </div>
  );
};

const DashboardHome = ({ stats, loading }) => (
  <div className="p-8">
    {/* Header */}
    <div className="mb-8">
      <h1 className="text-3xl font-bold text-gray-900">Seller Dashboard</h1>
      <p className="text-gray-600 mt-2">
        Welcome back! Here's your store overview.
      </p>
    </div>

    {/* Stats Grid */}
    {loading ? (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[...Array(4)].map((_, index) => (
          <div key={index} className="bg-white rounded-2xl p-6 animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
            <div className="h-6 bg-gray-200 rounded w-3/4"></div>
          </div>
        ))}
      </div>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl p-6 shadow-lg"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                Total Products
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.totalProducts}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <Package size={24} className="text-blue-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-6 shadow-lg"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                Active Products
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.activeProducts}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <TrendingUp size={24} className="text-green-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-6 shadow-lg"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Orders</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.totalOrders}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <Users size={24} className="text-purple-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl p-6 shadow-lg"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">
                ${stats.totalRevenue.toFixed(2)}
              </p>
            </div>
            <div className="p-3 bg-african-gold/20 rounded-lg">
              <DollarSign size={24} className="text-african-gold" />
            </div>
          </div>
        </motion.div>
      </div>
    )}

    {/* Quick Actions */}
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="grid md:grid-cols-2 gap-8"
    >
      {/* Recent Orders */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Recent Orders
        </h3>
        <div className="space-y-4">
          {[...Array(3)].map((_, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div>
                <p className="font-medium text-gray-900">
                  Order #ORD-{Date.now() + index}
                </p>
                <p className="text-sm text-gray-600">
                  2 items • ${(Math.random() * 100 + 20).toFixed(2)}
                </p>
              </div>
              <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                Pending
              </span>
            </div>
          ))}
        </div>
        <Link
          to="/seller/orders"
          className="block text-center mt-4 text-african-sun hover:text-african-sunset font-medium"
        >
          View All Orders
        </Link>
      </div>

      {/* Product Performance */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Top Products
        </h3>
        <div className="space-y-4">
          {['African Print Dress', 'Wood Carving Art', 'Handmade Jewelry'].map(
            (product, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-200 rounded-lg"></div>
                  <div>
                    <p className="font-medium text-gray-900">{product}</p>
                    <p className="text-sm text-gray-600">
                      {Math.floor(Math.random() * 50) + 10} sales
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    ${(Math.random() * 100 + 20).toFixed(2)}
                  </p>
                  <p className="text-sm text-green-600">
                    +{Math.floor(Math.random() * 20)}%
                  </p>
                </div>
              </div>
            )
          )}
        </div>
        <Link
          to="/seller/products"
          className="block text-center mt-4 text-african-sun hover:text-african-sunset font-medium"
        >
          Manage Products
        </Link>
      </div>
    </motion.div>
  </div>
);

const SellerSettings = () => (
  <div className="p-8">
    <div className="max-w-4xl">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Store Settings</h1>

      <div className="bg-white rounded-2xl shadow-lg p-6 space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Store Information
          </h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Store Name
              </label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-african-sun focus:border-african-sun"
                placeholder="Your Store Name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contact Email
              </label>
              <input
                type="email"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-african-sun focus:border-african-sun"
                placeholder="store@email.com"
              />
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Store Description
          </h3>
          <textarea
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-african-sun focus:border-african-sun"
            placeholder="Tell customers about your store..."
          ></textarea>
        </div>

        <div className="flex justify-end">
          <button className="btn-primary">Save Changes</button>
        </div>
      </div>
    </div>
  </div>
);

export default SellerDashboard;
