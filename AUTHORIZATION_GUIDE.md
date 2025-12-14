# 🔐 Hệ thống Phân quyền & Quản trị

## 📋 Tổng quan

Hệ thống có 2 vai trò (roles):
- **Admin**: Quản trị viên - toàn quyền
- **Staff**: Nhân viên - quyền hạn chế

## 👥 Phân quyền

### Admin
✅ Xem tất cả bản ghi scan
✅ Xóa bất kỳ bản ghi scan nào
✅ Quản lý users (CRUD)
✅ Xem thống kê tổng quan
✅ Truy cập Admin Dashboard

### Staff
✅ Quét QR/Barcode
✅ Xem các bản ghi scan của mình
✅ Chỉnh sửa các bản ghi scan của mình
❌ Không thể xem/sửa/xóa bản ghi của người khác
❌ Không thể quản lý users
❌ Không thể truy cập Admin Dashboard

## 🔒 Bảo mật API

### Middleware Authentication
Tất cả API đều được bảo vệ bởi middleware `authMiddleware`:

```javascript
// Header bắt buộc
Authorization: Bearer <token>
```

### API Endpoints

#### Public APIs
```
POST /api/scans - Tạo bản ghi scan (Auth required)
```

#### Staff APIs
```
GET  /api/scans/my - Lấy scans của mình (Auth required)
PUT  /api/scans/:id - Sửa scan của mình (Auth + Owner check)
```

#### Admin Only APIs
```
GET    /api/admin/users       - Lấy tất cả users
POST   /api/admin/users       - Tạo user mới
PUT    /api/admin/users/:id   - Cập nhật user
DELETE /api/admin/users/:id   - Xóa user

GET    /api/admin/scans       - Lấy tất cả scans
DELETE /api/admin/scans/:id   - Xóa scan

GET    /api/admin/stats       - Xem thống kê
```

## 🎯 Luồng hoạt động

### 1. Đăng nhập
```
User → Login → Backend verify → Return token + role → Frontend save to localStorage
```

### 2. Mỗi API request
```
Frontend → Add "Authorization: Bearer <token>" header → Backend verify token → Check role → Allow/Deny
```

### 3. Phân quyền UI
```
- Admin login → Redirect to /admin
- Staff login → Redirect to /scan
- Navigation menu hiển thị khác nhau theo role
```

## 🖥️ Giao diện

### Admin Dashboard (`/admin`)
**Tabs:**
- **📊 Thống kê**: Tổng số scans, users, scans theo user, 10 scans gần nhất
- **📱 Quản lý Scans**: Xem tất cả, xóa scan
- **👥 Quản lý Users**: Tạo/sửa/xóa users

**Chức năng:**
- Tạo user mới với username/password/role
- Chỉnh sửa thông tin user (username, role)
- Xóa user (trừ admin chính)
- Xem và xóa bất kỳ scan nào
- Xem thống kê realtime

### Staff Dashboard (`/staff`)
**Chức năng:**
- Xem danh sách scan của mình
- Chỉnh sửa nội dung scan của mình
- Không thể xóa hoặc xem scan của người khác

### Scan Page (`/scan`)
**Chức năng:**
- Quét QR/Barcode
- Tự động lưu vào database với user_id
- Hiển thị kết quả và thông tin người quét

## 🔐 Bảo mật triển khai

### Hiện tại (Development)
- Token giả lập: `admin_jwt_token`, `staff_jwt_token`
- Password plain text
- Không có token expiration

### Cần làm cho Production
1. **JWT thật**
   ```javascript
   const jwt = require('jsonwebtoken');
   const token = jwt.sign({ id, username, role }, SECRET_KEY, { expiresIn: '24h' });
   ```

2. **Hash password**
   ```javascript
   const bcrypt = require('bcrypt');
   const hashedPassword = await bcrypt.hash(password, 10);
   ```

3. **HTTPS**
   - SSL/TLS certificates
   - Secure cookies

4. **Rate limiting**
   ```javascript
   const rateLimit = require('express-rate-limit');
   ```

5. **Input validation**
   ```javascript
   const { body, validationResult } = require('express-validator');
   ```

## 📝 Tài khoản mặc định

### Admin
- Username: `admin`
- Password: `123456`
- Token: `admin_jwt_token`

### Staff
- Username: `staff`
- Password: `123456`
- Token: `staff_jwt_token`

## 🧪 Test Cases

### Test Admin Functions
1. Login as admin
2. Truy cập `/admin` → ✅ Success
3. Tạo user mới → ✅ Success
4. Xem tất cả scans → ✅ Success
5. Xóa scan → ✅ Success

### Test Staff Functions
1. Login as staff
2. Truy cập `/admin` → ❌ Redirect to /scan
3. Quét QR → ✅ Success
4. Xem scans của mình → ✅ Success
5. Sửa scan của mình → ✅ Success
6. Sửa scan của người khác → ❌ 403 Forbidden

### Test API Security
```bash
# No token → 401
curl http://localhost:5000/api/admin/users

# Staff token + admin endpoint → 403
curl -H "Authorization: Bearer staff_jwt_token" http://localhost:5000/api/admin/users

# Admin token + admin endpoint → 200
curl -H "Authorization: Bearer admin_jwt_token" http://localhost:5000/api/admin/users
```

## 📊 Database Schema

### users table
```sql
- id (PK)
- username (UNIQUE)
- password
- role (ENUM: 'admin', 'staff')
- created_at
```

### scans table
```sql
- id (PK)
- content
- user_id (FK → users.id)
- timestamp
- created_at
```

## 🚀 Chạy hệ thống

1. **Backend**
   ```bash
   cd backend
   node index.js
   ```

2. **Frontend**
   ```bash
   cd frontend
   npm run dev
   ```

3. **Test**
   - Admin: http://localhost:5173 → Login (admin/123456)
   - Staff: http://localhost:5173 → Login (staff/123456)
