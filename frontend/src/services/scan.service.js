import axios from "axios";

// ĐỊNH NGHĨA BASE URL
// API_BASE_URL này phải trỏ đến endpoint xử lý các bản ghi quét (ví dụ: /api/scans) 
// trên máy chủ Backend của bạn (ví dụ: đang chạy ở cổng 5000)
// Trong dự án thực tế, giá trị này nên được lưu trong file .env (biến môi trường)
const API_BASE_URL = "http://localhost:5000/api/scans"; 

// TẠO INSTANCE AXIOS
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

/**
 * @name createScanRecord
 * @description Gửi dữ liệu mã vạch/QR đã quét đến Backend để xác thực và lưu vào DB.
 * @param {object} data - Chứa nội dung mã (content), user, thời gian, và id ca làm việc (shift_id).
 * @returns {Promise} Trả về Promise của Axios chứa phản hồi từ server.
 */
const createScanRecord = (data) => {
  // Phương thức POST được sử dụng để thêm mới dữ liệu (Tạo bản ghi)
  return http.post("/", data); 
};

/**
 * @name getAllScans
 * @description Lấy danh sách tất cả các bản ghi quét (dùng cho giao diện Admin/Staff).
 * @returns {Promise} Trả về danh sách bản ghi scans.
 */
const getAllScans = () => {
  // Phương thức GET được sử dụng để truy vấn dữ liệu
  return http.get("/");
};

/**
 * @name getScanById
 * @description Lấy thông tin chi tiết của một bản ghi scan dựa trên ID.
 * @param {string} id - ID của bản ghi.
 * @returns {Promise} Trả về chi tiết bản ghi.
 */
const getScanById = (id) => {
  // Cú pháp đường dẫn: /api/scans/:id
  return http.get(`/${id}`);
};

// ... Các hàm khác (ví dụ: updateScan, deleteScan, findByShift)

const ScanService = {
  createScanRecord,
  getAllScans,
  getScanById,
  // Thêm các hàm CRUD khác nếu cần cho Admin
};

export default ScanService;