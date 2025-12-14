const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const { authMiddleware, adminOnly, ownerOrAdmin } = require("./middleware/auth");
const app = express();

const PORT = 5000;

// Cấu hình CORS để cho phép React (chạy trên port khác) truy cập 
app.use(cors({ origin: ["http://localhost:5173", "http://localhost:3000"] })); 
app.use(express.json()); 


const db = mysql.createConnection({
    host: "localhost", // Thay đổi nếu dùng Docker hoặc server khác
    user: "root",
    password: "Dunglamkh0n!nh", 
    database: "myapp",
});

db.connect(err => {
    if (err) {
        // Lỗi này cần được xử lý cẩn thận trong môi trường sản xuất
        console.error("Lỗi Kết Nối MySQL:", err.stack);
        return;
    }
    console.log("Đã Kết Nối MySQL với ID:", db.threadId);
});

// 2. Định nghĩa API Endpoint cho Scans
// Endpoint: POST /api/scans (Để tạo bản ghi quét mới)
app.post("/api/scans", (req, res) => {
    const { content, user_id, timestamp } = req.body;

    console.log('📥 Nhận request scan:', { content, user_id, timestamp });

    // Validation
    if (!content || !user_id || !timestamp) {
        return res.status(400).json({ 
            message: "Thiếu thông tin bắt buộc (content, user_id, timestamp)" 
        });
    }

    // Kiểm tra user có tồn tại không
    const checkUserSql = "SELECT id FROM users WHERE id = ?";
    db.query(checkUserSql, [user_id], (err, userResult) => {
        if (err) {
            console.error("❌ Lỗi kiểm tra user:", err);
            return res.status(500).json({ 
                message: "Lỗi kiểm tra user.",
                error: err.message 
            });
        }

        // Nếu user không tồn tại, tạo user mặc định
        if (userResult.length === 0) {
            console.log('⚠️ User không tồn tại, tạo user mặc định với ID:', user_id);
            const createUserSql = "INSERT INTO users (id, username, password, role) VALUES (?, ?, ?, ?)";
            db.query(createUserSql, [user_id, `user_${user_id}`, 'default', 'staff'], (err) => {
                if (err) {
                    console.error("❌ Lỗi tạo user:", err);
                    // Tiếp tục thử insert scan với user_id = 1 (admin)
                    insertScan(1);
                    return;
                }
                insertScan(user_id);
            });
        } else {
            insertScan(user_id);
        }
    });

    function insertScan(userId) {
        const sql = "INSERT INTO scans (content, user_id, timestamp) VALUES (?, ?, ?)";
        db.query(sql, [content, userId, timestamp], (err, result) => {
            if (err) {
                console.error("❌ Lỗi khi thêm bản ghi scan:", err);
                console.error("Chi tiết:", err.sqlMessage);
                return res.status(500).json({ 
                    message: "Lỗi server khi lưu dữ liệu.", 
                    error: err.sqlMessage || err.message,
                    code: err.code
                });
            }
            
            console.log(`✅ Đã lưu scan ID: ${result.insertId}, Content: ${content}, User: ${userId}`);
            
            res.status(201).json({ 
                message: "Bản ghi quét đã được tạo thành công", 
                id: result.insertId,
                scanContent: content,
                timestamp: timestamp
            });
        });
    }
});

// ==================== ADMIN APIs ====================

// GET /api/admin/scans - Lấy tất cả scans (Admin only)
app.get("/api/admin/scans", authMiddleware, adminOnly, (req, res) => {
    const sql = `
        SELECT 
            s.id,
            s.content,
            s.user_id,
            u.username,
            u.role,
            s.timestamp,
            s.created_at
        FROM scans s
        LEFT JOIN users u ON s.user_id = u.id
        ORDER BY s.timestamp DESC
    `;
    
    db.query(sql, (err, result) => {
        if (err) {
            console.error("Lỗi truy vấn dữ liệu:", err);
            return res.status(500).json({ error: "Lỗi truy vấn dữ liệu" });
        }
        res.json(result);
    });
});

// GET /api/admin/users - Lấy tất cả users (Admin only)
app.get("/api/admin/users", authMiddleware, adminOnly, (req, res) => {
    const sql = "SELECT id, username, role, created_at FROM users ORDER BY created_at DESC";
    
    db.query(sql, (err, result) => {
        if (err) {
            console.error("Lỗi truy vấn users:", err);
            return res.status(500).json({ error: "Lỗi truy vấn users" });
        }
        res.json(result);
    });
});

// POST /api/admin/users - Tạo user mới (Admin only)
app.post("/api/admin/users", authMiddleware, adminOnly, (req, res) => {
    const { username, password, role } = req.body;
    
    if (!username || !password || !role) {
        return res.status(400).json({ message: "Thiếu thông tin bắt buộc" });
    }
    
    // Trong production, hash password với bcrypt
    const sql = "INSERT INTO users (username, password, role) VALUES (?, ?, ?)";
    
    db.query(sql, [username, password, role], (err, result) => {
        if (err) {
            console.error("Lỗi tạo user:", err);
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ message: "Username đã tồn tại" });
            }
            return res.status(500).json({ error: "Lỗi tạo user" });
        }
        
        res.status(201).json({ 
            message: "Tạo user thành công",
            userId: result.insertId,
            username
        });
    });
});

// PUT /api/admin/users/:id - Cập nhật user (Admin only)
app.put("/api/admin/users/:id", authMiddleware, adminOnly, (req, res) => {
    const userId = req.params.id;
    const { username, role } = req.body;
    
    const sql = "UPDATE users SET username = ?, role = ? WHERE id = ?";
    
    db.query(sql, [username, role, userId], (err, result) => {
        if (err) {
            console.error("Lỗi cập nhật user:", err);
            return res.status(500).json({ error: "Lỗi cập nhật user" });
        }
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "User không tồn tại" });
        }
        
        res.json({ message: "Cập nhật user thành công" });
    });
});

// DELETE /api/admin/users/:id - Xóa user (Admin only)
app.delete("/api/admin/users/:id", authMiddleware, adminOnly, (req, res) => {
    const userId = req.params.id;
    
    if (userId == 1) {
        return res.status(400).json({ message: "Không thể xóa admin chính" });
    }
    
    const sql = "DELETE FROM users WHERE id = ?";
    
    db.query(sql, [userId], (err, result) => {
        if (err) {
            console.error("Lỗi xóa user:", err);
            return res.status(500).json({ error: "Lỗi xóa user" });
        }
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "User không tồn tại" });
        }
        
        res.json({ message: "Xóa user thành công" });
    });
});

// DELETE /api/admin/scans/:id - Xóa scan (Admin only)
app.delete("/api/admin/scans/:id", authMiddleware, adminOnly, (req, res) => {
    const scanId = req.params.id;
    
    const sql = "DELETE FROM scans WHERE id = ?";
    
    db.query(sql, [scanId], (err, result) => {
        if (err) {
            console.error("Lỗi xóa scan:", err);
            return res.status(500).json({ error: "Lỗi xóa scan" });
        }
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Scan không tồn tại" });
        }
        
        res.json({ message: "Xóa scan thành công" });
    });
});

// ==================== STAFF APIs ====================

// GET /api/scans/my - Lấy scans của user hiện tại
app.get("/api/scans/my", authMiddleware, (req, res) => {
    const sql = `
        SELECT 
            s.id,
            s.content,
            s.user_id,
            s.timestamp,
            s.created_at
        FROM scans s
        WHERE s.user_id = ?
        ORDER BY s.timestamp DESC
    `;
    
    db.query(sql, [req.user.id], (err, result) => {
        if (err) {
            console.error("Lỗi truy vấn scans:", err);
            return res.status(500).json({ error: "Lỗi truy vấn dữ liệu" });
        }
        res.json(result);
    });
});

// PUT /api/scans/:id - Cập nhật scan (Owner hoặc Admin)
app.put("/api/scans/:id", authMiddleware, (req, res) => {
    const scanId = req.params.id;
    const { content } = req.body;
    
    // Kiểm tra quyền sở hữu
    const checkSql = "SELECT user_id FROM scans WHERE id = ?";
    
    db.query(checkSql, [scanId], (err, result) => {
        if (err) {
            return res.status(500).json({ error: "Lỗi kiểm tra quyền" });
        }
        
        if (result.length === 0) {
            return res.status(404).json({ message: "Scan không tồn tại" });
        }
        
        const scanUserId = result[0].user_id;
        
        // Chỉ owner hoặc admin mới được sửa
        if (req.user.role !== 'admin' && req.user.id !== scanUserId) {
            return res.status(403).json({ message: "Không có quyền chỉnh sửa scan này" });
        }
        
        // Cập nhật
        const updateSql = "UPDATE scans SET content = ? WHERE id = ?";
        
        db.query(updateSql, [content, scanId], (err) => {
            if (err) {
                console.error("Lỗi cập nhật scan:", err);
                return res.status(500).json({ error: "Lỗi cập nhật scan" });
            }
            
            res.json({ message: "Cập nhật scan thành công" });
        });
    });
});

// GET /api/stats - Thống kê (Admin only)
app.get("/api/admin/stats", authMiddleware, adminOnly, (req, res) => {
    const queries = {
        totalScans: "SELECT COUNT(*) as count FROM scans",
        totalUsers: "SELECT COUNT(*) as count FROM users",
        scansByUser: `
            SELECT u.username, COUNT(s.id) as scan_count 
            FROM users u 
            LEFT JOIN scans s ON u.id = s.user_id 
            GROUP BY u.id, u.username
            ORDER BY scan_count DESC
        `,
        recentScans: `
            SELECT s.*, u.username 
            FROM scans s 
            LEFT JOIN users u ON s.user_id = u.id 
            ORDER BY s.created_at DESC 
            LIMIT 10
        `
    };
    
    const stats = {};
    let completed = 0;
    
    Object.keys(queries).forEach(key => {
        db.query(queries[key], (err, result) => {
            if (!err) {
                stats[key] = result;
            }
            completed++;
            
            if (completed === Object.keys(queries).length) {
                res.json(stats);
            }
        });
    });
});

// 3. Khởi động Server
app.listen(PORT, () => {
    console.log(`Máy chủ Backend đang chạy trên cổng ${PORT}`);
});

// Lưu ý: Cần thêm logic để tạo bảng 'scans' trong MySQL nếu chưa có.
// CREATE TABLE scans (
//     id INT AUTO_INCREMENT PRIMARY KEY,
//     content VARCHAR(255),
//     user_id INT,
//     timestamp DATETIME
// );