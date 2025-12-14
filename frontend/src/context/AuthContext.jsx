import React, { createContext, useState, useContext, useEffect } from 'react';
import AuthService from '../services/auth.service';
import { useNavigate } from 'react-router-dom';

// 1. Tạo Context
export const AuthContext = createContext(null);

// Custom Hook tiện ích để sử dụng AuthContext
export const useAuth = () => {
  return useContext(AuthContext);
};

// 2. Component Provider
export const AuthProvider = ({ children }) => {
    // Lấy trạng thái từ Local Storage nếu có
    const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);
    const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('user'));
    const [userRole, setUserRole] = useState(user ? user.role : 'guest');
    const navigate = useNavigate();

    // Kiểm tra quyền truy cập camera/micro ban đầu (ví dụ: dùng Permissions API)
    // Đây là một "powerful feature" và cần được kiểm soát [2, 3].
    const checkCameraPermission = async () => {
    if ('permissions' in navigator) {
        try {
            const result = await navigator.permissions.query({ name: 'camera' });
            console.log(`Trạng thái quyền Camera: ${result.state}`);
            // 'granted', 'denied', or 'prompt' [4]
            if (result.state === 'denied') {
                    // Hiển thị thông báo hướng dẫn người dùng bật quyền nếu cần
            }
            } catch (e) {
            console.error("Không thể truy vấn Permissions API:", e);
        }
    }
    };

    useEffect(() => {
        checkCameraPermission();
    }, []);

    const login = async (username, password) => {
    try {
        // Gọi Auth Service để xác thực
        const response = await AuthService.login(username, password); 
        
        // Giả định response chứa { token: 'jwt', role: 'admin'/'staff' }
        const userData = response.data; 

        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        setIsAuthenticated(true);
        setUserRole(userData.role);
        
        // Chuyển hướng sau khi đăng nhập thành công
        if (userData.role === 'admin') {
        navigate('/admin');
        } else {
        navigate('/scan');
        }
        
    } catch (error) {
        console.error("Login failed:", error);
        throw new Error("Tên đăng nhập hoặc mật khẩu không đúng.");
    }
    };

    const logout = () => {
        localStorage.removeItem('user');
        setUser(null);
        setIsAuthenticated(false);
        setUserRole('guest');
        navigate('/login');
    };

    // Giá trị Context được chia sẻ
    const value = {
        isAuthenticated,
        userRole,
        user,
        login,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};