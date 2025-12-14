
import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api/auth";

const http = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const login = async (username, password) => {
  // Trong ứng dụng thực tế:
  // return http.post("/login", { username, password });

  // GIẢ LẬP: Xác thực dựa trên tên người dùng
  await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API delay

  if (username === 'admin' && password === '123456') {
    return {
      data: {
        id: 1,
        token: 'admin_jwt_token',
        role: 'admin',
        username: 'admin'
      }
    };
  } else if (username === 'staff' && password === '123456') {
    return {
      data: {
        id: 2,
        token: 'staff_jwt_token',
        role: 'staff',
        username: 'staff'
      }
    };
  } else {
    throw new Error("Invalid credentials");
  }
};

const AuthService = {
  login,
  // Thêm các hàm khác: register, logout (thường chỉ xóa token ở FE), refresh token
};

export default AuthService;