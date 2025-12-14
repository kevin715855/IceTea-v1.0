# 🔧 Hướng dẫn khắc phục lỗi "Không lưu được vào database"

## Nguyên nhân thường gặp:
1. ❌ Bảng `users` hoặc `scans` chưa được tạo
2. ❌ Bảng `users` không có dữ liệu (foreign key constraint)
3. ❌ Backend chưa chạy hoặc CORS bị lỗi
4. ❌ User chưa đăng nhập đúng

## ✅ Giải pháp:

### Bước 1: Kiểm tra Database

```bash
# Chạy script kiểm tra
cd e:\PROJECT\ScanQR\backend
node check_db.js
```

### Bước 2: Tạo lại Database (nếu cần)

```bash
# Mở MySQL Command Line
mysql -u root -p

# Nhập password: Dunglamkh0n!nh
```

```sql
-- Xóa database cũ (nếu có lỗi)
DROP DATABASE IF EXISTS myapp;

-- Tạo database mới
CREATE DATABASE myapp;

-- Thoát
exit
```

```bash
# Chạy script tạo bảng
mysql -u root -pDunglamkh0n!nh myapp < e:/PROJECT/ScanQR/backend/database/create_tables.sql
```

### Bước 3: Kiểm tra lại

```bash
node check_db.js
```

Kết quả mong đợi:
```
✅ Kết nối MySQL thành công!
✅ Bảng 'users' OK - Có 2 user
✅ Bảng 'scans' OK - Có 0 bản ghi
```

### Bước 4: Khởi động lại Backend

```bash
# Dừng backend cũ (Ctrl+C)
# Chạy lại
node index.js
```

Kết quả mong đợi:
```
Đã Kết Nối MySQL với ID: 123
Máy chủ Backend đang chạy trên cổng 5000
```

### Bước 5: Test Scan

1. Mở frontend: `http://localhost:5173`
2. Đăng nhập với:
   - Username: `admin`
   - Password: `123456`
3. Quét QR/Barcode
4. Kiểm tra kết quả

## 🔍 Debug

### Kiểm tra Backend Console
Khi bạn quét, backend sẽ log:
```
📥 Nhận request scan: { content: '20230055', user_id: 1, timestamp: '...' }
✅ Đã lưu scan ID: 1, Content: 20230055, User: 1
```

### Kiểm tra Browser Console (F12)
```
✓ Đã lưu scan vào database: { id: 1, scanContent: '20230055', ... }
```

### Kiểm tra Database trực tiếp

```sql
USE myapp;

-- Xem users
SELECT * FROM users;

-- Xem scans gần nhất
SELECT 
    s.id,
    s.content,
    u.username,
    s.timestamp
FROM scans s
JOIN users u ON s.user_id = u.id
ORDER BY s.timestamp DESC
LIMIT 10;
```

## 📝 Những gì đã được cải thiện:

### Backend
- ✅ Tự động tạo user nếu không tồn tại
- ✅ Kiểm tra user trước khi insert scan
- ✅ Error logging chi tiết hơn
- ✅ Xử lý foreign key constraint tốt hơn

### Frontend
- ✅ Hiển thị User ID và Username khi lỗi
- ✅ Error message chi tiết hơn
- ✅ Gợi ý khắc phục lỗi trong UI

### Auth Service
- ✅ Trả về user ID khi login
- ✅ Admin: ID=1, Staff: ID=2

## 🎯 Test Case

### Test 1: Login và Scan
```
1. Login: admin/123456
2. Scan QR: "20230055"
3. Kết quả: ✅ Đã lưu vào database thành công!
```

### Test 2: Kiểm tra Database
```sql
SELECT * FROM scans ORDER BY id DESC LIMIT 1;
```

Kết quả mong đợi:
```
+----+-----------+---------+---------------------+
| id | content   | user_id | timestamp           |
+----+-----------+---------+---------------------+
|  1 | 20230055  |       1 | 2025-12-14 10:30:00 |
+----+-----------+---------+---------------------+
```

## ⚠️ Lưu ý quan trọng

1. **MySQL phải đang chạy**: Kiểm tra MySQL service
2. **Port 5000 phải available**: Backend cần port này
3. **CORS đã được fix**: Frontend (5173) → Backend (5000)
4. **Đăng nhập trước khi scan**: Cần có user context

## 📞 Nếu vẫn lỗi

Gửi thông tin sau:
1. Kết quả của `node check_db.js`
2. Backend console log
3. Browser console log (F12)
4. Screenshot lỗi
