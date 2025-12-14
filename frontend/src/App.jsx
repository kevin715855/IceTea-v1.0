import React from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from './context/AuthContext'; 

// Import các component trang
import LoginPage from "./pages/LoginPage";
import ScanPage from "./pages/ScanPage";
import AdminDashboard from "./pages/AdminDashboard";
import StaffDashboard from "./pages/StaffDashboard";
import NotFoundPage from "./pages/NotFoundPage";

// Component bảo vệ Route (Route Guard)
const PrivateRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, userRole } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (requiredRole && userRole !== requiredRole) {
    // Chuyển hướng người dùng không có quyền đến trang quét hoặc trang chủ
    return <Navigate to="/scan" replace />; 
  }

  return children;
};

// Layout chính và Navigation
function MainLayout() {
    const { isAuthenticated, userRole, logout } = useAuth();
    
    return (
        <>
            <nav className="bg-blue-600 p-4 text-white shadow-md">
                <div className="container mx-auto flex justify-between">
                    <Link to={isAuthenticated ? (userRole === 'admin' ? "/admin" : "/scan") : "/"} className="font-bold text-xl hover:text-gray-300">
                        Web Scanner PWA
                    </Link>
                    <div className="flex space-x-4">
                        {isAuthenticated && (
                            <>
                                {userRole === 'admin' && (
                                    <>
                                        <Link to="/admin" className="hover:text-gray-300">📊 Admin Dashboard</Link>
                                    </>
                                )}
                                {userRole === 'staff' && (
                                    <>
                                        <Link to="/scan" className="hover:text-gray-300">📱 Quét mã</Link>
                                        <Link to="/staff" className="hover:text-gray-300">📋 Bản ghi của tôi</Link>
                                    </>
                                )}
                                <button 
                                    onClick={logout}
                                    className="hover:text-gray-300"
                                >
                                    🚪 Đăng xuất
                                </button>
                            </>
                        )}
                        {!isAuthenticated && (
                            <Link to="/login" className="hover:text-gray-300">Đăng nhập</Link>
                        )}
                    </div>
                </div>
            </nav>

            <div className="container mx-auto mt-8 px-4">
                <Routes>
                    {/* Public Routes */}
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="*" element={<NotFoundPage />} />

                    {/* Default Route */}
                    <Route path="/" element={<Navigate to={isAuthenticated ? (userRole === 'admin' ? "/admin" : "/scan") : "/login"} replace />} />

                    {/* Protected Routes */}
                    <Route path="/scan" element={
                      <PrivateRoute requiredRole="staff">
                          <ScanPage />
                      </PrivateRoute>
                    } />
                    
                    <Route path="/staff" element={
                      <PrivateRoute requiredRole="staff">
                          <StaffDashboard />
                      </PrivateRoute>
                    } />
                    
                    <Route path="/admin" element={
                      <PrivateRoute requiredRole="admin">
                          <AdminDashboard />
                      </PrivateRoute>
                    } />

                </Routes>
            </div>
        </>
    );
}

function App() {
    // BrowserRouter phải nằm ngoài AuthProvider nếu AuthProvider sử dụng Hook useNavigate [1].
    return (
      <BrowserRouter>
        <AuthProvider>
            <MainLayout />
        </AuthProvider>
      </BrowserRouter>
    );
}

export default App;