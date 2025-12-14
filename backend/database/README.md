## Cấu trúc bảng

### Bảng `users`
- `id` (INT): ID người dùng (Primary Key, Auto Increment)
- `username` (VARCHAR): Tên đăng nhập (Unique)
- `password` (VARCHAR): Mật khẩu đã mã hóa
- `role` (ENUM): Vai trò ('admin' hoặc 'staff')
- `created_at` (TIMESTAMP): Thời gian tạo tài khoản

### Bảng `scans`
- `id` (INT): ID bản ghi quét (Primary Key, Auto Increment)
- `content` (TEXT): Nội dung QR/Barcode đã quét
- `user_id` (INT): ID người dùng thực hiện quét (Foreign Key)
- `timestamp` (DATETIME): Thời gian quét
- `created_at` (TIMESTAMP): Thời gian tạo bản ghi

## Tài khoản mặc định
- **Admin**: username: `admin`, password: `password`
- **Staff**: username: `staff1`, password: `password`

**Lưu ý**: Đổi mật khẩu này trong môi trường production!
