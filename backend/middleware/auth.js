const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: "No token" });

    req.user = token.includes('admin')
        ? { id: 1, username: 'admin', role: 'admin' }
        : token.includes('staff')
            ? { id: 2, username: 'staff', role: 'staff' }
            : null;

    if (!req.user) return res.status(401).json({ message: "Invalid token" });
    next();
};

const adminOnly = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: "Admin only" });
    }
    next();
};

module.exports = { authMiddleware, adminOnly };
