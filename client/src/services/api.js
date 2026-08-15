import axios from 'axios';

// Resolve API base URL from environment or default to local server
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 15000 // 15 seconds timeout
});

/**
 * Helper to handle API response errors cleanly
 */
const handleApiError = (error) => {
  if (error.response && error.response.data) {
    return error.response.data;
  }
  return {
    success: false,
    message: error.message || 'Unable to connect to server. Please check your internet connection.'
  };
};

/**
 * Register a new user
 * @param {Object} userData - { name, email, password }
 */
export const registerUser = async (userData) => {
  try {
    const response = await api.post('/auth/register', userData);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

/**
 * Login user
 * @param {Object} credentials - { email, password }
 */
export const loginUser = async (credentials) => {
  try {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

/**
 * Request password reset email
 * @param {string} email
 */
export const forgotPassword = async (email) => {
  try {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

/**
 * Verify reset token validity and expiry
 * @param {string} token
 */
export const verifyResetToken = async (token) => {
  try {
    const response = await api.get(`/auth/reset-password/${token}`);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

/**
 * Reset password with valid token
 * @param {string} token
 * @param {string} newPassword
 */
export const resetPassword = async (token, newPassword) => {
  try {
    const response = await api.post(`/auth/reset-password/${token}`, { password: newPassword });
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export default api;
