// src/pages/admin/CouponManagement.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Filter, Edit3, Trash2, Copy } from 'lucide-react';
import { couponsAPI } from '../../services/api';
import toast from 'react-hot-toast';
import CouponForm from './CouponForm';

const CouponManagement = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchCoupons();
  }, [statusFilter]);

  const fetchCoupons = async () => {
    try {
      const response = await couponsAPI.getCoupons({
        active: statusFilter === 'all' ? undefined : statusFilter === 'active',
      });
      setCoupons(response.data.data.coupons);
    } catch (error) {
      console.error('Failed to fetch coupons:', error);
      toast.error('Failed to load coupons');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingCoupon(null);
    setShowForm(true);
  };

  const handleEdit = (coupon) => {
    setEditingCoupon(coupon);
    setShowForm(true);
  };

  const handleDelete = async (couponId) => {
    if (!window.confirm('Are you sure you want to delete this coupon?')) return;

    try {
      await couponsAPI.deleteCoupon(couponId);
      toast.success('Coupon deleted successfully');
      fetchCoupons();
    } catch (error) {
      toast.error('Failed to delete coupon');
    }
  };

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    toast.success('Coupon code copied to clipboard!');
  };

  const filteredCoupons = coupons.filter(
    (coupon) =>
      coupon.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      coupon.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatus = (coupon) => {
    const now = new Date();
    const validFrom = new Date(coupon.valid_from);
    const validUntil = new Date(coupon.valid_until);

    if (!coupon.is_active) return 'inactive';
    if (now < validFrom) return 'scheduled';
    if (now > validUntil) return 'expired';
    if (coupon.usage_limit && coupon.used_count >= coupon.usage_limit)
      return 'limit_reached';
    return 'active';
  };

  const getStatusBadge = (coupon) => {
    const status = getStatus(coupon);
    const statusConfig = {
      active: { color: 'bg-green-100 text-green-800', label: 'Active' },
      inactive: { color: 'bg-red-100 text-red-800', label: 'Inactive' },
      expired: { color: 'bg-gray-100 text-gray-800', label: 'Expired' },
      scheduled: { color: 'bg-blue-100 text-blue-800', label: 'Scheduled' },
      limit_reached: {
        color: 'bg-orange-100 text-orange-800',
        label: 'Limit Reached',
      },
    };
    const config = statusConfig[status] || statusConfig.inactive;
    return (
      <span
        className={`px-2 py-1 text-xs font-medium rounded-full ${config.color}`}
      >
        {config.label}
      </span>
    );
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Coupon Management
          </h1>
          <p className="text-gray-600 mt-2">
            Create and manage discount coupons
          </p>
        </div>

        <button
          onClick={handleCreate}
          className="btn-primary inline-flex items-center"
        >
          <Plus size={20} className="mr-2" />
          Create Coupon
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="relative">
            <Search
              size={20}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search coupons..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-african-sun focus:border-african-sun transition-colors"
            />
          </div>

          <div className="relative">
            <Filter
              size={20}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-african-sun focus:border-african-sun transition-colors"
            >
              <option value="all">All Coupons</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Coupons Grid */}
      <div className="grid gap-6">
        {loading ? (
          [...Array(3)].map((_, index) => (
            <div key={index} className="bg-white rounded-2xl p-6 animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
          ))
        ) : filteredCoupons.length > 0 ? (
          filteredCoupons.map((coupon, index) => (
            <motion.div
              key={coupon.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-african-sun">
                      {coupon.discount_type === 'percentage'
                        ? `${coupon.discount_value}%`
                        : `$${coupon.discount_value}`}
                    </div>
                    <div className="text-xs text-gray-500">DISCOUNT</div>
                  </div>

                  <div>
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {coupon.code}
                      </h3>
                      <button
                        onClick={() => handleCopyCode(coupon.code)}
                        className="text-gray-400 hover:text-african-sun transition-colors"
                        title="Copy code"
                      >
                        <Copy size={16} />
                      </button>
                      {getStatusBadge(coupon)}
                    </div>

                    {coupon.description && (
                      <p className="text-gray-600 text-sm">
                        {coupon.description}
                      </p>
                    )}

                    <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                      <span>Min: ${coupon.min_order_amount}</span>
                      <span>•</span>
                      <span>
                        Used: {coupon.used_count}
                        {coupon.usage_limit ? `/${coupon.usage_limit}` : ''}
                      </span>
                      <span>•</span>
                      <span>
                        Valid:{' '}
                        {new Date(coupon.valid_from).toLocaleDateString()} -{' '}
                        {new Date(coupon.valid_until).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleEdit(coupon)}
                    className="text-gray-600 hover:text-african-sun transition-colors p-2"
                    title="Edit Coupon"
                  >
                    <Edit3 size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(coupon.id)}
                    className="text-gray-600 hover:text-red-600 transition-colors p-2"
                    title="Delete Coupon"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="text-center py-12">
            <Search size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No coupons found
            </h3>
            <p className="text-gray-600">
              {searchTerm || statusFilter !== 'all'
                ? 'No coupons match your search criteria.'
                : "You haven't created any coupons yet."}
            </p>
          </div>
        )}
      </div>

      {/* Coupon Form Modal */}
      {showForm && (
        <CouponForm
          coupon={editingCoupon}
          onClose={() => {
            setShowForm(false);
            setEditingCoupon(null);
          }}
          onSuccess={() => {
            setShowForm(false);
            setEditingCoupon(null);
            fetchCoupons();
            toast.success(
              editingCoupon ? 'Coupon updated!' : 'Coupon created!'
            );
          }}
        />
      )}
    </div>
  );
};

export default CouponManagement;
