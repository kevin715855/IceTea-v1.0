import httpClient from '../utils/httpClient';

/**
 * Scan Service
 * Handles all scan-related API calls
 */
class ScanService {
  /**
   * Create a new scan record
   * @param {Object} data - Scan data (content, user_id, timestamp, shift_id)
   * @returns {Promise} Response with created scan record
   */
  async createScanRecord(data) {
    return httpClient.post('/scans', data);
  }

  /**
   * Get all scan records
   * @returns {Promise} Response with array of scan records
   */
  async getAllScans() {
    return httpClient.get('/scans');
  }

  /**
   * Get scan record by ID
   * @param {number} id - Scan record ID
   * @returns {Promise} Response with scan record details
   */
  async getScanById(id) {
    return httpClient.get(`/scans/${id}`);
  }

  /**
   * Get scans for current authenticated user
   * @returns {Promise} Response with user's scan records
   */
  async getMyScanRecords() {
    return httpClient.get('/scans/my');
  }

  /**
   * Update scan record
   * @param {number} id - Scan record ID
   * @param {Object} data - Updated scan data
   * @returns {Promise} Response with updated scan record
   */
  async updateScanRecord(id, data) {
    return httpClient.put(`/scans/${id}`, data);
  }

  /**
   * Delete scan record
   * @param {number} id - Scan record ID
   * @returns {Promise} Response confirming deletion
   */
  async deleteScanRecord(id) {
    return httpClient.delete(`/scans/${id}`);
  }

  /**
   * Get scans by user ID
   * @param {number} userId - User ID
   * @returns {Promise} Response with user's scan records
   */
  async getScansByUserId(userId) {
    return httpClient.get(`/scans/user/${userId}`);
  }

  /**
   * Get scans within date range
   * @param {string} startDate - Start date (YYYY-MM-DD)
   * @param {string} endDate - End date (YYYY-MM-DD)
   * @returns {Promise} Response with filtered scan records
   */
  async getScansByDateRange(startDate, endDate) {
    return httpClient.get('/scans/date-range', {
      params: { startDate, endDate }
    });
  }

  /**
   * Get scans by shift ID
   * @param {number} shiftId - Shift ID
   * @returns {Promise} Response with shift's scan records
   */
  async getScansByShift(shiftId) {
    return httpClient.get(`/scans/shift/${shiftId}`);
  }

  /**
   * Search scans by content
   * @param {string} query - Search query
   * @returns {Promise} Response with matching scan records
   */
  async searchScans(query) {
    return httpClient.get('/scans/search', {
      params: { q: query }
    });
  }

  /**
   * Get scan statistics
   * @returns {Promise} Response with scan statistics
   */
  async getScanStats() {
    return httpClient.get('/scans/stats');
  }

  /**
   * Export scans to CSV
   * @param {Object} filters - Optional filters (startDate, endDate, userId)
   * @returns {Promise} Response with CSV data
   */
  async exportScansToCSV(filters = {}) {
    return httpClient.get('/scans/export/csv', {
      params: filters,
      responseType: 'blob'
    });
  }
}

export default new ScanService();