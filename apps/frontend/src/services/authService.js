/**
 * Authentication Service
 *
 * Handles all authentication-related API calls.
 */

import api from './apiClient.js';

/**
 * Sign up a new user
 */
export const signup = async (email, password) => {
  try {
    const response = await api.post('/auth/signup', { email, password });
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: { message: 'Signup failed' } };
  }
};

/**
 * Log in a user
 */
export const login = async (email, password) => {
  try {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: { message: 'Login failed' } };
  }
};

/**
 * Get current authenticated user
 */
export const getCurrentUser = async () => {
  try {
    const response = await api.get('/auth/me');
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: { message: 'Failed to get user' } };
  }
};

/**
 * Log out user (clears token)
 */
export const logout = () => {
  // Deprecated: now handled by AuthContext and oidcService
};

/**
 * Get user profile
 */
export const getProfile = async () => {
  try {
    const response = await api.get('/auth/profile');
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: { message: 'Failed to fetch profile' } };
  }
};

/**
 * Update user profile
 */
export const updateProfile = async (profileData) => {
  try {
    const response = await api.put('/auth/profile', profileData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: { message: 'Failed to update profile' } };
  }
};

/**
 * Delete user account
 */
export const deleteAccount = async () => {
  try {
    const response = await api.delete('/auth/profile');
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: { message: 'Failed to delete account' } };
  }
};

/**
 * Upload an image
 */
export const uploadImage = async (file) => {
  try {
    const formData = new FormData();
    formData.append('image', file);

    const response = await api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: { message: 'Failed to upload image' } };
  }
};

/**
 * Change password
 */
export const changePassword = async (currentPassword, newPassword) => {
  try {
    const response = await api.put('/auth/change-password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: { message: 'Failed to change password' } };
  }
};

export default api;
