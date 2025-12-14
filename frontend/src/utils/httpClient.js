/**
 * Centralized HTTP client with interceptors
 */

import axios from 'axios';
import { API_CONFIG } from '../constants';
import { getAuthUser, removeAuthUser } from './storageUtils';

/**
 * Create axios instance with default configuration
 */
const httpClient = axios.create({
    baseURL: API_CONFIG.BASE_URL,
    timeout: API_CONFIG.TIMEOUT,
    headers: {
        'Content-Type': 'application/json',
    },
});

/**
 * Request interceptor - Add auth token to requests
 */
httpClient.interceptors.request.use(
    (config) => {
        const user = getAuthUser();
        if (user && user.token) {
            config.headers.Authorization = `Bearer ${user.token}`;
        }
        return config;
    },
    (error) => {
        console.error('Request error:', error);
        return Promise.reject(error);
    }
);

/**
 * Response interceptor - Handle common errors
 */
httpClient.interceptors.response.use(
    (response) => response,
    (error) => {
        // Handle 401 Unauthorized
        if (error.response && error.response.status === 401) {
            console.error('Unauthorized - clearing auth data');
            removeAuthUser();
            window.location.href = '/login';
        }

        // Handle network errors
        if (!error.response) {
            console.error('Network error:', error.message);
            return Promise.reject(new Error('Lỗi kết nối mạng. Vui lòng kiểm tra internet.'));
        }

        // Extract error message
        const errorMessage = error.response?.data?.message || error.message || 'Đã xảy ra lỗi';

        return Promise.reject({
            ...error,
            message: errorMessage,
            statusCode: error.response?.status,
            data: error.response?.data,
        });
    }
);

export default httpClient;
