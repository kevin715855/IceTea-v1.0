-- Thêm dữ liệu mẫu cho testing
USE myapp;

-- Thêm một số bản ghi quét mẫu
INSERT INTO scans (content, user_id, timestamp) VALUES 
('QR-12345-ABCDE', 1, NOW()),
('BARCODE-9876543210', 2, DATE_SUB(NOW(), INTERVAL 1 HOUR)),
('https://example.com/product/123', 1, DATE_SUB(NOW(), INTERVAL 2 HOUR)),
('EAN-13: 1234567890123', 2, DATE_SUB(NOW(), INTERVAL 3 HOUR)),
('Order-ID: ORD-2025-001', 1, DATE_SUB(NOW(), INTERVAL 4 HOUR));

-- Xem dữ liệu
SELECT 
    s.id,
    s.content,
    u.username,
    s.timestamp,
    s.created_at
FROM scans s
JOIN users u ON s.user_id = u.id
ORDER BY s.timestamp DESC;
