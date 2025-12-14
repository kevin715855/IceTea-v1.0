-- Tạo database nếu chưa tồn tại
CREATE DATABASE IF NOT EXISTS myapp;

-- Sử dụng database
USE myapp;

-- Tạo bảng users (để quản lý người dùng)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'staff') DEFAULT 'staff',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tạo bảng scans (để lưu bản ghi quét QR/Barcode)
CREATE TABLE IF NOT EXISTS scans (
    id INT AUTO_INCREMENT PRIMARY KEY,
    content TEXT NOT NULL,
    user_id INT NOT NULL,
    timestamp DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_timestamp (timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Thêm dữ liệu mẫu cho bảng users
INSERT INTO users (username, password, role) VALUES 
('admin', '$2b$10$uK2bT8G9F4b1nQxW9Zp6u.3Q4eBZVtRfwB4jGzaz8AQ7EzxKJ0mMy', 'admin'), -- password: 123456
('staff1', '$2b$10$uK2bT8G9F4b1nQxW9Zp6u.3Q4eBZVtRfwB4jGzaz8AQ7EzxKJ0mMy', 'staff')  -- password: 123456
ON DUPLICATE KEY UPDATE username=username;

-- Xem cấu trúc bảng
DESCRIBE scans;
DESCRIBE users;
