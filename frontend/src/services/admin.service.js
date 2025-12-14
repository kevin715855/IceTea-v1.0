import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api/admin";

const http = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor để tự động thêm token vào mỗi request
http.interceptors.request.use(
  (config) => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

const AdminService = {
  // Users Management
  getAllUsers: () => http.get("/users"),
  createUser: (userData) => http.post("/users", userData),
  updateUser: (userId, userData) => http.put(`/users/${userId}`, userData),
  deleteUser: (userId) => http.delete(`/users/${userId}`),

  // Scans Management
  getAllScans: () => http.get("/scans"),
  deleteScan: (scanId) => http.delete(`/scans/${scanId}`),

  // Statistics
  getStats: () => http.get("/stats"),
};

export default AdminService;
