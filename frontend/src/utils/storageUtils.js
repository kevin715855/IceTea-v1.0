/**
 * Utility functions for localStorage operations
 */

import { AUTH_CONFIG } from '../constants';

/**
 * Safely get item from localStorage
 * @param {string} key - Storage key
 * @param {*} defaultValue - Default value if key not found
 * @returns {*} - Parsed value or default
 */
export const getStorageItem = (key, defaultValue = null) => {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
        console.error(`Error reading from localStorage (${key}):`, error);
        return defaultValue;
    }
};

/**
 * Safely set item in localStorage
 * @param {string} key - Storage key
 * @param {*} value - Value to store
 * @returns {boolean} - Success status
 */
export const setStorageItem = (key, value) => {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.error(`Error writing to localStorage (${key}):`, error);
        return false;
    }
};

/**
 * Remove item from localStorage
 * @param {string} key - Storage key
 */
export const removeStorageItem = (key) => {
    try {
        localStorage.removeItem(key);
    } catch (error) {
        console.error(`Error removing from localStorage (${key}):`, error);
    }
};

/**
 * Clear all localStorage
 */
export const clearStorage = () => {
    try {
        localStorage.clear();
    } catch (error) {
        console.error('Error clearing localStorage:', error);
    }
};

/**
 * Get authenticated user from storage
 * @returns {object|null} - User object or null
 */
export const getAuthUser = () => {
    return getStorageItem(AUTH_CONFIG.TOKEN_KEY, null);
};

/**
 * Save authenticated user to storage
 * @param {object} user - User object
 * @returns {boolean} - Success status
 */
export const setAuthUser = (user) => {
    return setStorageItem(AUTH_CONFIG.TOKEN_KEY, user);
};

/**
 * Remove authenticated user from storage
 */
export const removeAuthUser = () => {
    removeStorageItem(AUTH_CONFIG.TOKEN_KEY);
};
