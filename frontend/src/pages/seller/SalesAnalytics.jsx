// src/pages/seller/SalesAnalytics.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Users, DollarSign, ShoppingCart } from 'lucide-react';

const SalesAnalytics = () => {
  const [timeRange, setTimeRange] = useState('30days');
  const [analytics, setAnalytics] = useState({});

  useEffect(() => {
    // Simulate fetching analytics data
    const mockData = {
      revenue: 12500,
      orders: 89,
      customers: 67,
      conversionRate: 4.2,
      chartData: generateChartData(timeRange),
      topProducts: [
        { name: 'African Print Dress', sales: 45, revenue: 2250 },
        { name: 'Wood Carving Art', sales: 32, revenue: 1600 },
        { name: 'Handmade Jewelry', sales: 28, revenue: 1400 },
        { name: 'Traditional Fabric', sales: 22, revenue: 1100 },
        { name: 'Leather Sandals', sales: 18, revenue: 900 },
      ],
    };
    setAnalytics(mockData);
  }, [timeRange]);

  function generateChartData(range) {
    // Generate mock chart data based on time range
    const data = [];
    const points = range === '7days' ? 7 : range === '30days' ? 30 : 12;

    for (let i = 0; i < points; i++) {
      data.push({
        date: range === '12months' ? `Month ${i + 1}` : `Day ${i + 1}`,
        sales: Math.floor(Math.random() * 20) + 5,
        revenue: Math.floor(Math.random() * 2000) + 500,
      });
    }
    return data;
  }

  const stats = [
    {
      label: 'Total Revenue',
      value: `$${analytics.revenue?.toLocaleString()}`,
      change: '+12.5%',
      icon: DollarSign,
      color: 'green',
    },
    {
      label: 'Total Orders',
      value: analytics.orders,
      change: '+8.3%',
      icon: ShoppingCart,
      color: 'blue',
    },
    {
      label: 'Customers',
      value: analytics.customers,
      change: '+15.2%',
      icon: Users,
      color: 'purple',
    },
    {
      label: 'Conversion Rate',
      value: `${analytics.conversionRate}%`,
      change: '+2.1%',
      icon: TrendingUp,
      color: 'orange',
    },
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Sales Analytics</h1>
          <p className="text-gray-600 mt-2">
            Track your store performance and sales metrics
          </p>
        </div>

        <select
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-african-sun focus:border-african-sun"
        >
          <option value="7days">Last 7 Days</option>
          <option value="30days">Last 30 Days</option>
          <option value="12months">Last 12 Months</option>
        </select>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-2xl p-6 shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    {stat.label}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {stat.value}
                  </p>
                  <p
                    className={`text-sm ${
                      stat.change.startsWith('+')
                        ? 'text-green-600'
                        : 'text-red-600'
                    } mt-1`}
                  >
                    {stat.change} from last period
                  </p>
                </div>
                <div
                  className={`p-3 rounded-lg ${
                    stat.color === 'green'
                      ? 'bg-green-100 text-green-600'
                      : stat.color === 'blue'
                        ? 'bg-blue-100 text-blue-600'
                        : stat.color === 'purple'
                          ? 'bg-purple-100 text-purple-600'
                          : 'bg-orange-100 text-orange-600'
                  }`}
                >
                  <Icon size={24} />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-6">
            Revenue Overview
          </h3>
          <div className="space-y-4">
            {analytics.chartData?.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-sm text-gray-600 w-20">{item.date}</span>
                <div className="flex-1 mx-4">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-african-sun h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(item.revenue / 2500) * 100}%` }}
                    ></div>
                  </div>
                </div>
                <span className="text-sm font-medium text-gray-900 w-20 text-right">
                  ${item.revenue}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Top Products */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-6">
            Top Products
          </h3>
          <div className="space-y-4">
            {analytics.topProducts?.map((product, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-african-sun/10 rounded-lg flex items-center justify-center">
                    <span className="text-african-sun font-bold text-sm">
                      {index + 1}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{product.name}</p>
                    <p className="text-sm text-gray-600">
                      {product.sales} sales
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    ${product.revenue}
                  </p>
                  <p className="text-sm text-green-600">
                    {Math.round((product.sales / analytics.orders) * 100)}% of
                    sales
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Performance Metrics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mt-8 bg-white rounded-2xl shadow-lg p-6"
      >
        <h3 className="text-lg font-semibold text-gray-900 mb-6">
          Performance Metrics
        </h3>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-african-sun mb-2">4.8</div>
            <p className="text-gray-600">Average Rating</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-african-sun mb-2">92%</div>
            <p className="text-gray-600">Customer Satisfaction</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-african-sun mb-2">2.1</div>
            <p className="text-gray-600">Avg. Items per Order</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default SalesAnalytics;
