import React from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { USER_ROLES, ROUTES } from './constants';
import LoginPage from './pages/LoginPage';
import ScanPage from './pages/ScanPage';
import AdminDashboard from './pages/AdminDashboard';
import StaffDashboard from './pages/StaffDashboard';
import NotFoundPage from './pages/NotFoundPage';

const PrivateRoute = ({ children, requiredRole }) => {
    const { isAuthenticated, userRole } = useAuth();

    if (!isAuthenticated) return <Navigate to={ROUTES.LOGIN} replace />;
    if (requiredRole && userRole !== requiredRole) {
        const redirectPath = userRole === USER_ROLES.ADMIN ? ROUTES.ADMIN_DASHBOARD : ROUTES.SCAN;
        return <Navigate to={redirectPath} replace />;
    }
    return children;
};

const Navigation = () => {
    const { isAuthenticated, userRole, user, logout } = useAuth();

    const getHomeLink = () =>
        isAuthenticated ? (userRole === USER_ROLES.ADMIN ? ROUTES.ADMIN_DASHBOARD : ROUTES.SCAN) : ROUTES.HOME;

    return (
        <nav className="bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg">
            <div className="container mx-auto px-4">
                <div className="flex justify-between items-center h-16">
                    <Link to={getHomeLink()} className="font-bold text-xl hover:text-gray-200 transition-colors flex items-center space-x-2">
                        <span>📱</span>
                        <span>IceTea Scanner</span>
                    </Link>

                    <div className="flex items-center space-x-6">
                        {isAuthenticated ? (
                            <>
                                {userRole === USER_ROLES.ADMIN && (
                                    <Link to={ROUTES.ADMIN_DASHBOARD} className="hover:text-gray-200 transition-colors flex items-center space-x-1">
                                        <span>📊</span>
                                        <span>Admin Dashboard</span>
                                    </Link>
                                )}

                                {userRole === USER_ROLES.STAFF && (
                                    <>
                                        <Link to={ROUTES.SCAN} className="hover:text-gray-200 transition-colors flex items-center space-x-1">
                                            <span>📱</span>
                                            <span>Quét mã</span>
                                        </Link>
                                        <Link to={ROUTES.STAFF_DASHBOARD} className="hover:text-gray-200 transition-colors flex items-center space-x-1">
                                            <span>📋</span>
                                            <span>Bản ghi của tôi</span>
                                        </Link>
                                    </>
                                )}

                                <div className="flex items-center space-x-4 border-l border-blue-500 pl-4">
                                    <span className="text-sm">👤 {user?.username}</span>
                                    <button onClick={logout} className="hover:text-gray-200 transition-colors flex items-center space-x-1 bg-blue-800 hover:bg-blue-900 px-3 py-1 rounded">
                                        <span>🚪</span>
                                        <span>Đăng xuất</span>
                                    </button>
                                </div>
                            </>
                        ) : (
                            <Link to={ROUTES.LOGIN} className="hover:text-gray-200 transition-colors bg-blue-800 hover:bg-blue-900 px-4 py-2 rounded">
                                Đăng nhập
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

/**
 * Main Layout Component
 */
const MainLayout = () => {
    const { isAuthenticated, userRole } = useAuth();

    const getDefaultRedirect = () => {
        if (!isAuthenticated) return ROUTES.LOGIN;
        return userRole === USER_ROLES.ADMIN
            ? ROUTES.ADMIN_DASHBOARD
            : ROUTES.SCAN;
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navigation />

            <main className="min-h-[calc(100vh-64px)]">
                <Routes>
                    {/* Public Routes */}
                    <Route path={ROUTES.LOGIN} element={<LoginPage />} />

                    {/* Default Route */}
                    <Route
                        path={ROUTES.HOME}
                        element={<Navigate to={getDefaultRedirect()} replace />}
                    />

                    {/* Protected Routes - Staff */}
                    <Route
                        path={ROUTES.SCAN}
                        element={
                            <PrivateRoute requiredRole={USER_ROLES.STAFF}>
                                <ScanPage />
                            </PrivateRoute>
                        }
                    />

                    <Route
                        path={ROUTES.STAFF_DASHBOARD}
                        element={
                            <PrivateRoute requiredRole={USER_ROLES.STAFF}>
                                <StaffDashboard />
                            </PrivateRoute>
                        }
                    />

                    {/* Protected Routes - Admin */}
                    <Route
                        path={ROUTES.ADMIN_DASHBOARD}
                        element={
                            <PrivateRoute requiredRole={USER_ROLES.ADMIN}>
                                <AdminDashboard />
                            </PrivateRoute>
                        }
                    />

                    {/* 404 Not Found */}
                    <Route path="*" element={<NotFoundPage />} />
                </Routes>
            </main>
        </div>
    );
};

/**
 * Root App Component
 * BrowserRouter wraps AuthProvider to enable navigation hooks in context
 */
const App = () => {
    return (
        <BrowserRouter>
            <AuthProvider>
                <MainLayout />
            </AuthProvider>
        </BrowserRouter>
    );
};

export default App;