// Middleware xác thực và phân quyền
const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
        return res.status(401).json({ message: "Không có token xác thực" });
    }
    
    const token = authHeader.split(' ')[1]; // Bearer <token>
    
    // Trong production, verify JWT token thật
    // const decoded = jwt.verify(token, SECRET_KEY);
    
    // Giả lập: parse token để lấy user info
    if (token.includes('admin')) {
        req.user = { id: 1, username: 'admin', role: 'admin' };
    } else if (token.includes('staff')) {
        req.user = { id: 2, username: 'staff', role: 'staff' };
    } else {
        return res.status(401).json({ message: "Token không hợp lệ" });
    }
    
    next();
};

// Middleware kiểm tra role admin
const adminOnly = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: "Chỉ admin mới có quyền truy cập" });
    }
    next();
};

// Middleware kiểm tra quyền sở hữu hoặc admin
const ownerOrAdmin = (req, res, next) => {
    const resourceUserId = parseInt(req.params.userId || req.body.user_id);
    
    if (req.user.role === 'admin' || req.user.id === resourceUserId) {
        next();
    } else {
        return res.status(403).json({ message: "Không có quyền truy cập tài nguyên này" });
    }
};

module.exports = { authMiddleware, adminOnly, ownerOrAdmin };
