// src/contexts/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));

  // Demo accounts data - moved outside to avoid recreation
  const DEMO_ACCOUNTS = {
    buyer: {
      email: 'buyer@afromarket.com',
      password: 'password',
      userData: {
        id: 1,
        email: 'buyer@afromarket.com',
        first_name: 'Demo',
        last_name: 'Buyer',
        role: 'buyer',
        is_verified: true,
      },
    },
    seller: {
      email: 'seller@afromarket.com',
      password: 'password',
      userData: {
        id: 2,
        email: 'seller@afromarket.com',
        first_name: 'Demo',
        last_name: 'Seller',
        role: 'seller',
        is_verified: true,
      },
    },
    admin: {
      email: 'admin@afromarket.com',
      password: 'password',
      userData: {
        id: 3,
        email: 'admin@afromarket.com',
        first_name: 'Demo',
        last_name: 'Admin',
        role: 'admin',
        is_verified: true,
      },
    },
  };

  const isDemoToken = (token) => {
    return token && token.startsWith('demo-token-');
  };

  const getDemoUserFromToken = (token) => {
    if (!isDemoToken(token)) return null;

    const role = token.replace('demo-token-', '');
    const demoAccount = Object.values(DEMO_ACCOUNTS).find(
      (account) => account.userData.role === role
    );
    return demoAccount ? demoAccount.userData : null;
  };

  useEffect(() => {
    if (token) {
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchUser = async () => {
    try {
      // Check if it's a demo token first
      if (isDemoToken(token)) {
        const demoUser = getDemoUserFromToken(token);
        if (demoUser) {
          setUser(demoUser);
          setLoading(false);
          return;
        } else {
          // Invalid demo token
          logout();
          return;
        }
      }

      // Regular API call for real tokens
      const response = await authAPI.getProfile();
      setUser(response.data.data.user);
    } catch (error) {
      console.error('Failed to fetch user:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      // Check if it's a demo account
      const demoAccount = Object.values(DEMO_ACCOUNTS).find(
        (account) => account.email === email && account.password === password
      );

      if (demoAccount) {
        // For demo purposes, simulate API response
        const demoToken = `demo-token-${demoAccount.userData.role}`;

        localStorage.setItem('token', demoToken);
        setToken(demoToken);
        // Set user immediately for demo accounts
        setUser(demoAccount.userData);

        return { success: true };
      }

      // Regular API login for real accounts
      const response = await authAPI.login({ email, password });
      const { token: newToken, user: userData } = response.data.data;

      localStorage.setItem('token', newToken);
      setToken(newToken);
      setUser(userData);

      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed',
      };
    }
  };

  const register = async (userData) => {
    try {
      const response = await authAPI.register(userData);
      const { token: newToken, user: newUser } = response.data.data;

      localStorage.setItem('token', newToken);
      setToken(newToken);
      setUser(newUser);

      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed',
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const updateProfile = async (profileData) => {
    try {
      // For demo users, update locally
      if (isDemoToken(token)) {
        const updatedUser = { ...user, ...profileData };
        setUser(updatedUser);
        return { success: true };
      }

      // For real users, call API
      const response = await authAPI.updateProfile(profileData);
      setUser(response.data.data.user);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Profile update failed',
      };
    }
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    updateProfile,
    isAuthenticated: !!user,
    isSeller: user?.role === 'seller' || user?.role === 'admin',
    isAdmin: user?.role === 'admin',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
