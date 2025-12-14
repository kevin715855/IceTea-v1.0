import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthService from '../services/auth.service';
import { USER_ROLES, ROUTES, MESSAGES } from '../constants';
import { getAuthUser, setAuthUser, removeAuthUser } from '../utils/storageUtils';

// Create Auth Context
export const AuthContext = createContext(null);

// Custom Hook to use Auth Context
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

// Auth Provider Component
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => getAuthUser());
    const [isAuthenticated, setIsAuthenticated] = useState(!!getAuthUser());
    const [userRole, setUserRole] = useState(user?.role || USER_ROLES.GUEST);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    // Check camera permissions on mount
    useEffect(() => {
        const checkCameraPermission = async () => {
            if ('permissions' in navigator) {
                try {
                    const result = await navigator.permissions.query({ name: 'camera' });
                    console.log(`Camera permission status: ${result.state}`);

                    if (result.state === 'denied') {
                        console.warn('Camera permission denied. User needs to enable it in browser settings.');
                    }
                } catch (e) {
                    console.error('Cannot query Permissions API:', e);
                }
            }
        };

        checkCameraPermission();
    }, []);

    // Update user state when it changes
    useEffect(() => {
        if (user) {
            setIsAuthenticated(true);
            setUserRole(user.role);
        } else {
            setIsAuthenticated(false);
            setUserRole(USER_ROLES.GUEST);
        }
    }, [user]);

    /**
     * Login function
     */
    const login = useCallback(async (username, password) => {
        try {
            setLoading(true);
            setError(null);

            const response = await AuthService.login(username, password);
            const userData = response.data;

            // Save user data
            setAuthUser(userData);
            setUser(userData);

            // Navigate based on role
            const targetRoute = userData.role === USER_ROLES.ADMIN
                ? ROUTES.ADMIN_DASHBOARD
                : ROUTES.SCAN;

            navigate(targetRoute);

            return userData;
        } catch (err) {
            console.error('Login failed:', err);
            const errorMessage = err.message || MESSAGES.AUTH.INVALID_CREDENTIALS;
            setError(errorMessage);
            throw new Error(errorMessage);
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    /**
     * Logout function
     */
    const logout = useCallback(() => {
        removeAuthUser();
        setUser(null);
        setIsAuthenticated(false);
        setUserRole(USER_ROLES.GUEST);
        setError(null);
        navigate(ROUTES.LOGIN);
    }, [navigate]);

    /**
     * Check if user has specific role
     */
    const hasRole = useCallback((role) => {
        return userRole === role;
    }, [userRole]);

    /**
     * Check if user is admin
     */
    const isAdmin = useCallback(() => {
        return userRole === USER_ROLES.ADMIN;
    }, [userRole]);

    /**
     * Check if user is staff
     */
    const isStaff = useCallback(() => {
        return userRole === USER_ROLES.STAFF;
    }, [userRole]);

    /**
     * Refresh user data
     */
    const refreshUser = useCallback(() => {
        const userData = getAuthUser();
        setUser(userData);
    }, []);

    // Context value
    const value = {
        user,
        isAuthenticated,
        userRole,
        loading,
        error,
        login,
        logout,
        hasRole,
        isAdmin,
        isStaff,
        refreshUser,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};