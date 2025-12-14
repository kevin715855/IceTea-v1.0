import httpClient from '../utils/httpClient';

/**
 * Admin Service
 * Handles all admin-related API calls
 */
class AdminService {
  // ==================== USER MANAGEMENT ====================

  /**
   * Get all users
   * @returns {Promise} Response with array of users
   */
  async getAllUsers() {
    return httpClient.get('/admin/users');
  }

  /**
   * Get user by ID
   * @param {number} userId - User ID
   * @returns {Promise} Response with user details
   */
  async getUserById(userId) {
    return httpClient.get(`/admin/users/${userId}`);
  }

  /**
   * Create new user
   * @param {Object} userData - User data (username, password, role)
   * @returns {Promise} Response with created user
   */
  async createUser(userData) {
    return httpClient.post('/admin/users', userData);
  }

  /**
   * Update user
   * @param {number} userId - User ID
   * @param {Object} userData - Updated user data
   * @returns {Promise} Response with updated user
   */
  async updateUser(userId, userData) {
    return httpClient.put(`/admin/users/${userId}`, userData);
  }

  /**
   * Delete user
   * @param {number} userId - User ID
   * @returns {Promise} Response confirming deletion
   */
  async deleteUser(userId) {
    return httpClient.delete(`/admin/users/${userId}`);
  }

  /**
   * Toggle user active status
   * @param {number} userId - User ID
   * @returns {Promise} Response with updated user
   */
  async toggleUserStatus(userId) {
    return httpClient.patch(`/admin/users/${userId}/toggle-status`);
  }

  // ==================== SCAN MANAGEMENT ====================

  /**
   * Get all scans
   * @returns {Promise} Response with array of scans
   */
  async getAllScans() {
    return httpClient.get('/admin/scans');
  }

  /**
   * Delete scan record
   * @param {number} scanId - Scan ID
   * @returns {Promise} Response confirming deletion
   */
  async deleteScan(scanId) {
    return httpClient.delete(`/admin/scans/${scanId}`);
  }

  /**
   * Delete multiple scans
   * @param {Array} scanIds - Array of scan IDs
   * @returns {Promise} Response confirming deletion
   */
  async deleteMultipleScans(scanIds) {
    return httpClient.post('/admin/scans/delete-multiple', { scanIds });
  }

  /**
   * Get scans with pagination
   * @param {number} page - Page number
   * @param {number} limit - Items per page
   * @returns {Promise} Response with paginated scans
   */
  async getScansPaginated(page = 1, limit = 10) {
    return httpClient.get('/admin/scans/paginated', {
      params: { page, limit }
    });
  }

  // ==================== STATISTICS ====================

  /**
   * Get dashboard statistics
   * @returns {Promise} Response with statistics data
   */
  async getStats() {
    return httpClient.get('/admin/stats');
  }

  /**
   * Get scans by user statistics
   * @returns {Promise} Response with scans grouped by user
   */
  async getScansByUserStats() {
    return httpClient.get('/admin/stats/scans-by-user');
  }

  /**
   * Get scans by date statistics
   * @param {string} startDate - Start date (YYYY-MM-DD)
   * @param {string} endDate - End date (YYYY-MM-DD)
   * @returns {Promise} Response with date-based statistics
   */
  async getScansByDateStats(startDate, endDate) {
    return httpClient.get('/admin/stats/scans-by-date', {
      params: { startDate, endDate }
    });
  }

  /**
   * Get activity log
   * @returns {Promise} Response with activity logs
   */
  async getActivityLog() {
    return httpClient.get('/admin/activity-log');
  }

  // ==================== SYSTEM ====================

  /**
   * Get system information
   * @returns {Promise} Response with system info
   */
  async getSystemInfo() {
    return httpClient.get('/admin/system/info');
  }

  /**
   * Clear old scans
   * @param {number} days - Delete scans older than X days
   * @returns {Promise} Response with number of deleted records
   */
  async clearOldScans(days) {
    return httpClient.delete('/admin/scans/clear-old', {
      params: { days }
    });
  }

  /**
   * Backup database
   * @returns {Promise} Response with backup file
   */
  async backupDatabase() {
    return httpClient.post('/admin/system/backup', {}, {
      responseType: 'blob'
    });
  }

  /**
   * Export data to Excel
   * @param {string} type - Data type to export (users, scans, all)
   * @returns {Promise} Response with Excel file
   */
  async exportToExcel(type = 'all') {
    return httpClient.get(`/admin/export/${type}`, {
      responseType: 'blob'
    });
  }
}

export default new AdminService();
