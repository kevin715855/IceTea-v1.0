/**
 * Utility functions for date formatting and manipulation
 */

/**
 * Convert JavaScript Date to MySQL datetime format (YYYY-MM-DD HH:MM:SS)
 * @param {Date} date - The date to convert
 * @returns {string} - MySQL formatted datetime string
 */
export const toMySQLDateTime = (date = new Date()) => {
    return date.toISOString().slice(0, 19).replace('T', ' ');
};

/**
 * Format date to Vietnamese locale string
 * @param {string|Date} date - The date to format
 * @returns {string} - Formatted date string
 */
export const toVietnameseDateTime = (date) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    });
};

/**
 * Format date to short Vietnamese format (DD/MM/YYYY)
 * @param {string|Date} date - The date to format
 * @returns {string} - Formatted date string
 */
export const toShortVietnameseDate = (date) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString('vi-VN');
};

/**
 * Get relative time (e.g., "2 giờ trước")
 * @param {string|Date} date - The date to compare
 * @returns {string} - Relative time string
 */
export const getRelativeTime = (date) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diffInSeconds = Math.floor((now - dateObj) / 1000);

    if (diffInSeconds < 60) return `${diffInSeconds} giây trước`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} phút trước`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} giờ trước`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} ngày trước`;
    return toShortVietnameseDate(dateObj);
};
