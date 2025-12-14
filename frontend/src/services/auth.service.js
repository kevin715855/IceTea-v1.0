import httpClient from '../utils/httpClient';
import { AUTH_CONFIG, USER_ROLES } from '../constants';

/**
 * Authentication Service
 * Handles all authentication related API calls
 */
class AuthService {
  /**
   * Login user
   * @param {string} username - User's username
   * @param {string} password - User's password
   * @returns {Promise} Response with user data and token
   */
  async login(username, password) {
    return httpClient.post('/auth/login', { username, password });
  }

  /**
   * Register new user (Admin only)
   * @param {Object} userData - User registration data
   * @returns {Promise} Response with created user
   */
  async register(userData) {
    return httpClient.post('/auth/register', userData);
  }

  /**
   * Verify token
   * @returns {Promise} Response with user data if token is valid
   */
  async verifyToken() {
    return httpClient.get('/auth/verify');
  }

  /**
   * Refresh authentication token
   * @param {string} refreshToken - Refresh token
   * @returns {Promise} Response with new access token
   */
  async refreshToken(refreshToken) {
    return httpClient.post('/auth/refresh', { refreshToken });
  }

  /**
   * Change password
   * @param {string} oldPassword - Current password
   * @param {string} newPassword - New password
   * @returns {Promise} Response confirming password change
   */
  async changePassword(oldPassword, newPassword) {
    return httpClient.post('/auth/change-password', { oldPassword, newPassword });
  }

  /**
   * Request password reset
   * @param {string} email - User's email
   * @returns {Promise} Response confirming reset email sent
   */
  async requestPasswordReset(email) {
    return httpClient.post('/auth/forgot-password', { email });
  }

  /**
   * Reset password with token
   * @param {string} token - Reset token
   * @param {string} newPassword - New password
   * @returns {Promise} Response confirming password reset
   */
  async resetPassword(token, newPassword) {
    return httpClient.post('/auth/reset-password', { token, newPassword });
  }
}

export default new AuthService();