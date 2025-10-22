// src/pages/admin/NewsletterManagement.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Mail, Download, Send, Users } from 'lucide-react';

const NewsletterManagement = () => {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [composeEmail, setComposeEmail] = useState({
    subject: '',
    message: '',
    to: 'all', // 'all' or 'selected'
  });

  useEffect(() => {
    // Simulate fetching subscribers
    const mockSubscribers = Array.from({ length: 50 }, (_, i) => ({
      id: i + 1,
      email: `user${i + 1}@example.com`,
      subscribed_at: new Date(
        Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000
      ).toISOString(),
      is_active: Math.random() > 0.1,
    }));
    setSubscribers(mockSubscribers);
    setLoading(false);
  }, []);

  const filteredSubscribers = subscribers.filter((subscriber) =>
    subscriber.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeSubscribers = subscribers.filter((s) => s.is_active);
  const inactiveSubscribers = subscribers.filter((s) => !s.is_active);

  const handleExport = () => {
    const csv = [
      ['Email', 'Subscribed At', 'Status'],
      ...activeSubscribers.map((s) => [s.email, s.subscribed_at, 'Active']),
    ]
      .map((row) => row.join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'newsletter-subscribers.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSendNewsletter = (e) => {
    e.preventDefault();
    if (!composeEmail.subject || !composeEmail.message) {
      alert('Please fill in subject and message');
      return;
    }

    const recipientCount =
      composeEmail.to === 'all' ? activeSubscribers.length : 1;
    alert(`Newsletter would be sent to ${recipientCount} subscribers!`);
    // In real app, integrate with email service
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Newsletter Management
        </h1>
        <p className="text-gray-600 mt-2">
          Manage email subscribers and send newsletters
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg p-6 text-center"
        >
          <Users size={32} className="mx-auto text-african-sun mb-2" />
          <div className="text-2xl font-bold text-gray-900">
            {activeSubscribers.length}
          </div>
          <p className="text-gray-600">Active Subscribers</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl shadow-lg p-6 text-center"
        >
          <Mail size={32} className="mx-auto text-african-sun mb-2" />
          <div className="text-2xl font-bold text-gray-900">
            {inactiveSubscribers.length}
          </div>
          <p className="text-gray-600">Inactive Subscribers</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl shadow-lg p-6 text-center"
        >
          <Send size={32} className="mx-auto text-african-sun mb-2" />
          <div className="text-2xl font-bold text-gray-900">24</div>
          <p className="text-gray-600">Newsletters Sent</p>
        </motion.div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Compose Newsletter */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <h2 className="text-xl font-semibold text-gray-900 mb-6">
            Compose Newsletter
          </h2>

          <form onSubmit={handleSendNewsletter} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Recipients
              </label>
              <select
                value={composeEmail.to}
                onChange={(e) =>
                  setComposeEmail((prev) => ({ ...prev, to: e.target.value }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-african-sun focus:border-african-sun"
              >
                <option value="all">
                  All Active Subscribers ({activeSubscribers.length})
                </option>
                <option value="selected">Selected Subscribers</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subject *
              </label>
              <input
                type="text"
                value={composeEmail.subject}
                onChange={(e) =>
                  setComposeEmail((prev) => ({
                    ...prev,
                    subject: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-african-sun focus:border-african-sun"
                placeholder="Newsletter subject..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message *
              </label>
              <textarea
                rows={6}
                value={composeEmail.message}
                onChange={(e) =>
                  setComposeEmail((prev) => ({
                    ...prev,
                    message: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-african-sun focus:border-african-sun"
                placeholder="Write your newsletter content..."
                required
              />
            </div>

            <button
              type="submit"
              className="w-full btn-primary inline-flex items-center justify-center"
            >
              <Send size={20} className="mr-2" />
              Send Newsletter
            </button>
          </form>
        </motion.div>

        {/* Subscribers List */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Subscribers</h2>
            <button
              onClick={handleExport}
              className="btn-outline inline-flex items-center text-sm"
            >
              <Download size={16} className="mr-2" />
              Export CSV
            </button>
          </div>

          {/* Search */}
          <div className="relative mb-4">
            <Search
              size={20}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search subscribers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-african-sun focus:border-african-sun transition-colors"
            />
          </div>

          {/* Subscribers List */}
          <div className="max-h-96 overflow-y-auto custom-scrollbar space-y-2">
            {loading ? (
              [...Array(5)].map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse flex items-center justify-between p-3"
                >
                  <div className="h-4 bg-gray-200 rounded w-32"></div>
                  <div className="h-3 bg-gray-200 rounded w-20"></div>
                </div>
              ))
            ) : filteredSubscribers.length > 0 ? (
              filteredSubscribers.map((subscriber, index) => (
                <div
                  key={subscriber.id}
                  className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        subscriber.is_active ? 'bg-green-500' : 'bg-red-500'
                      }`}
                    />
                    <span className="text-sm text-gray-900">
                      {subscriber.email}
                    </span>
                  </div>
                  <span className="text-xs text-gray-500">
                    {new Date(subscriber.subscribed_at).toLocaleDateString()}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <Search size={32} className="mx-auto text-gray-400 mb-2" />
                <p className="text-gray-500">No subscribers found</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default NewsletterManagement;
