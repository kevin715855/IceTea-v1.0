# 🚀 Hướng dẫn Setup và Chạy Ứng dụng Quét QR

## Bước 1: Setup Database MySQL

### 1.1. Tạo bảng trong MySQL
```bash
# Mở MySQL Command Line
mysql -u root -p

# Nhập password: Dunglamkh0n!nh
```

### 1.2. Chạy script tạo bảng
```sql
source e:/PROJECT/ScanQR/backend/database/create_tables.sql
```

Hoặc:
```bash
mysql -u root -pDunglamkh0n!nh < e:/PROJECT/ScanQR/backend/database/create_tables.sql
```

### 1.3. (Tùy chọn) Thêm dữ liệu mẫu
```sql
source e:/PROJECT/ScanQR/backend/database/seed_data.sql
```

### 1.4. Kiểm tra bảng đã tạo
```sql
USE myapp;
SHOW TABLES;
DESCRIBE scans;
DESCRIBE users;
```

## Bước 2: Chạy Backend Server

```bash
# Mở terminal mới và di chuyển vào thư mục backend
cd e:\PROJECT\ScanQR\backend

# Cài đặt dependencies (nếu chưa)
npm install

# Chạy server
node index.js
```

✅ Backend sẽ chạy tại: `http://localhost:5000`

## Bước 3: Chạy Frontend

```bash
# Mở terminal mới và di chuyển vào thư mục frontend
cd e:\PROJECT\ScanQR\frontend

# Cài đặt dependencies (nếu chưa)
npm install

# Chạy development server
npm run dev
```

✅ Frontend sẽ chạy tại: `http://localhost:5173`

## Bước 4: Sử dụng Ứng dụng

### 4.1. Đăng nhập
- Truy cập: `http://localhost:5173`
- Sử dụng tài khoản:
  - **Admin**: `admin` / `password`
  - **Staff**: `staff1` / `password`

### 4.2. Quét QR/Barcode
1. Sau khi đăng nhập, bạn sẽ được chuyển đến trang quét
2. Cho phép truy cập camera khi trình duyệt yêu cầu
3. Di chuyển camera đến mã QR hoặc barcode
4. Hệ thống sẽ tự động quét và lưu vào database

### 4.3. Xem kết quả
- Sau khi quét, màn hình sẽ hiển thị:
  - ✓ Nội dung QR/Barcode
  - ✓ Scan ID
  - ✓ Tên người quét
  - ✓ Thời gian quét
  - ✓ Trạng thái lưu vào database

## 📊 Kiểm tra Database

### Xem tất cả bản ghi scan
```sql
USE myapp;

SELECT 
    s.id,
    s.content,
    u.username,
    s.timestamp,
    s.created_at
FROM scans s
JOIN users u ON s.user_id = u.id
ORDER BY s.timestamp DESC;
```

### Xem thống kê
```sql
-- Đếm số lần quét của mỗi user
SELECT 
    u.username,
    COUNT(s.id) as total_scans
FROM users u
LEFT JOIN scans s ON u.id = s.user_id
GROUP BY u.id, u.username;
```

## 🔧 Troubleshooting

### Lỗi CORS
- Đảm bảo backend đang chạy tại port 5000
- Kiểm tra CORS origin trong `backend/index.js`

### Lỗi Database Connection
- Kiểm tra MySQL đang chạy
- Kiểm tra username/password trong `backend/index.js`
- Kiểm tra database `myapp` đã được tạo

### Camera không hoạt động
- Đảm bảo bạn đã cho phép truy cập camera
- Sử dụng HTTPS hoặc localhost (HTTP không được phép truy cập camera)
- Kiểm tra camera không bị ứng dụng khác sử dụng

### Không lưu được vào database
- Kiểm tra Console của browser (F12) để xem lỗi
- Kiểm tra Console của backend server
- Đảm bảo user đã đăng nhập và có user_id

## 📝 Cấu trúc Flow

```
1. User đăng nhập → AuthContext lưu thông tin user
2. Camera khởi động → @zxing/library ready
3. Quét QR/Barcode → Lấy giá trị content
4. Gửi API POST → /api/scans với {content, user_id, timestamp}
5. Backend validate → Lưu vào MySQL table `scans`
6. Response success → Hiển thị kết quả cho user
```

## 🎯 API Endpoints

### POST /api/scans
Tạo bản ghi quét mới
```json
Request:
{
  "content": "QR-12345-ABCDE",
  "user_id": 1,
  "timestamp": "2025-12-14T10:30:00.000Z"
}

Response:
{
  "message": "Bản ghi quét đã được tạo thành công",
  "id": 1,
  "scanContent": "QR-12345-ABCDE",
  "timestamp": "2025-12-14T10:30:00.000Z"
}
```

### GET /api/scans
Lấy danh sách tất cả bản ghi quét
```json
Response:
[
  {
    "id": 1,
    "content": "QR-12345-ABCDE",
    "user_id": 1,
    "username": "admin",
    "timestamp": "2025-12-14T10:30:00.000Z",
    "created_at": "2025-12-14T10:30:00.000Z"
  }
]
```
