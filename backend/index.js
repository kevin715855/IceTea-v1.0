const express = require("express");
const fs = require("fs");
const http = require("http");
const https = require("https");
const mysql = require("mysql2");
const cors = require("cors");
const bcrypt = require("bcrypt");
const dotenv = require("dotenv");
const { authMiddleware, adminOnly } = require("./middleware/auth");
const app = express();

dotenv.config();

process.on("unhandledRejection", (reason) => {
    console.error("❌ Unhandled Rejection:", reason);
});

process.on("uncaughtException", (err) => {
    console.error("❌ Uncaught Exception:", err);
});

// If running behind a reverse proxy (Nginx/Caddy/Cloudflare) terminating HTTPS,
// this helps Express derive correct protocol/IP.
app.set("trust proxy", 1);

const allowedOrigins = (process.env.CORS_ORIGINS || "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

app.use(
    cors({
        origin: allowedOrigins.length ? allowedOrigins : true,
    })
);
app.use(express.json());

// Basic health check for deploy monitoring
app.get("/api/health", (req, res) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
});

const db = mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "123456",
    database: process.env.DB_NAME || "myapp",
});

db.connect(err => {
    if (err) console.error("MySQL Error:", err.message);
    else console.log("✅ MySQL Connected, ID:", db.threadId);
});

const query = (sql, params) => new Promise((res, rej) =>
    db.query(sql, params, (err, result) => err ? rej(err) : res(result))
);

const hashPassword = (plain) => bcrypt.hash(plain, 10);

// POST /api/auth/login - Login with username/password
app.post("/api/auth/login", async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ message: "Missing username or password" });
        }

        const users = await query("SELECT id, username, password, role FROM users WHERE username = ?", [username]);
        if (!users.length) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const user = users[0];
        const valid = await bcrypt.compare(password, user.password);
        if (!valid) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const token = `${user.role}_jwt_token_${Date.now()}`;
        res.json({
            id: user.id,
            username: user.username,
            role: user.role,
            token
        });
    } catch (err) {
        console.error("❌ Login error:", err.message);
        res.status(500).json({ error: "Login failed" });
    }
});

// Helper: Check user exists, create if not
const ensureUser = async (userId) => {
    const users = await query("SELECT id FROM users WHERE id = ?", [userId]);
    if (!users.length) {
        const hashed = await hashPassword("123456");
        await query(
            "INSERT INTO users (id, username, password, role) VALUES (?, ?, ?, ?)",
            [userId, `user_${userId}`, hashed, 'staff']
        );
    }
};

// POST /api/scans
app.post("/api/scans", async (req, res) => {
    try {
        const { content, user_id, timestamp } = req.body;
        if (!content || !user_id || !timestamp) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        await ensureUser(user_id);
        const result = await query(
            "INSERT INTO scans (content, user_id, timestamp) VALUES (?, ?, ?)",
            [content, user_id, timestamp]
        );

        console.log(`✅ Scan saved: ID ${result.insertId}, User ${user_id}`);
        res.status(201).json({
            message: "Scan created successfully",
            id: result.insertId,
            scanContent: content,
            timestamp
        });
    } catch (err) {
        console.error("❌ Error:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// GET /api/admin/scans - Admin only
app.get("/api/admin/scans", authMiddleware, adminOnly, async (req, res) => {
    try {
        const scans = await query(`
      SELECT s.id, s.content, s.user_id, u.username, s.timestamp, s.created_at
      FROM scans s LEFT JOIN users u ON s.user_id = u.id
      ORDER BY s.timestamp DESC
    `);
        res.json(scans);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/admin/users - Admin only
app.get("/api/admin/users", authMiddleware, adminOnly, async (req, res) => {
    try {
        const users = await query(
            "SELECT id, username, role, created_at FROM users ORDER BY created_at DESC"
        );
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/admin/users - Admin only
app.post("/api/admin/users", authMiddleware, adminOnly, async (req, res) => {
    try {
        const { username, password, role } = req.body;
        if (!username || !password || !role) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        const hashed = await hashPassword(password);
        const result = await query(
            "INSERT INTO users (username, password, role) VALUES (?, ?, ?)",
            [username, hashed, role]
        );

        res.status(201).json({
            message: "User created successfully",
            userId: result.insertId,
            username
        });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: "Username already exists" });
        }
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/admin/users/:id - Admin only
app.put("/api/admin/users/:id", authMiddleware, adminOnly, async (req, res) => {
    try {
        const { username, role, password } = req.body;
        const fields = [];
        const params = [];
        if (username) {
            fields.push("username = ?");
            params.push(username);
        }
        if (role) {
            fields.push("role = ?");
            params.push(role);
        }
        if (password) {
            fields.push("password = ?");
            params.push(await hashPassword(password));
        }
        if (!fields.length) return res.status(400).json({ message: "No changes" });
        params.push(req.params.id);

        const result = await query(`UPDATE users SET ${fields.join(", ")} WHERE id = ?`, params);

        if (!result.affectedRows) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json({ message: "User updated successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/admin/users/:id - Admin only
app.delete("/api/admin/users/:id", authMiddleware, adminOnly, async (req, res) => {
    try {
        if (req.params.id == 1) {
            return res.status(400).json({ message: "Cannot delete admin user" });
        }

        const result = await query("DELETE FROM users WHERE id = ?", [req.params.id]);
        if (!result.affectedRows) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json({ message: "User deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/admin/scans/:id - Admin only
app.delete("/api/admin/scans/:id", authMiddleware, adminOnly, async (req, res) => {
    try {
        const result = await query("DELETE FROM scans WHERE id = ?", [req.params.id]);
        if (!result.affectedRows) {
            return res.status(404).json({ message: "Scan not found" });
        }

        res.json({ message: "Scan deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/scans/my - User's scans
app.get("/api/scans/my", authMiddleware, async (req, res) => {
    try {
        const scans = await query(
            "SELECT id, content, user_id, timestamp, created_at FROM scans WHERE user_id = ? ORDER BY timestamp DESC",
            [req.user.id]
        );
        res.json(scans);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/scans/:id - Update own scan
app.put("/api/scans/:id", authMiddleware, async (req, res) => {
    try {
        const scan = await query("SELECT user_id FROM scans WHERE id = ?", [req.params.id]);
        if (!scan.length) return res.status(404).json({ message: "Scan not found" });

        if (req.user.role !== 'admin' && req.user.id !== scan[0].user_id) {
            return res.status(403).json({ message: "Unauthorized" });
        }

        await query("UPDATE scans SET content = ? WHERE id = ?", [req.body.content, req.params.id]);
        res.json({ message: "Scan updated successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/admin/stats - Stats only
app.get("/api/admin/stats", authMiddleware, adminOnly, async (req, res) => {
    try {
        const [totalScans] = await query("SELECT COUNT(*) as count FROM scans");
        const [totalUsers] = await query("SELECT COUNT(*) as count FROM users");
        const scansByUser = await query(
            "SELECT u.username, COUNT(s.id) as scan_count FROM users u LEFT JOIN scans s ON u.id = s.user_id GROUP BY u.id ORDER BY scan_count DESC"
        );
        const recentScans = await query(
            "SELECT s.*, u.username FROM scans s LEFT JOIN users u ON s.user_id = u.id ORDER BY s.created_at DESC LIMIT 10"
        );

        res.json({ totalScans: totalScans.count, totalUsers: totalUsers.count, scansByUser, recentScans });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const port = Number(process.env.PORT) || 5000;

// Global error handler (last middleware)
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
    console.error("❌ API error:", err);
    res.status(500).json({
        message: "Internal Server Error",
    });
});

const useHttps = String(process.env.USE_HTTPS || "").toLowerCase() === "true";
if (useHttps) {
    const certPath = process.env.SSL_CERT_PATH;
    const keyPath = process.env.SSL_KEY_PATH;
    if (!certPath || !keyPath) {
        console.error("❌ USE_HTTPS=true but SSL_CERT_PATH/SSL_KEY_PATH are missing");
        process.exit(1);
    }

    const tlsOptions = {
        cert: fs.readFileSync(certPath),
        key: fs.readFileSync(keyPath),
    };

    https.createServer(tlsOptions, app).listen(port, () => {
        console.log(`🔒 HTTPS Server running on port ${port}`);
    });
} else {
    http.createServer(app).listen(port, () => console.log(`🚀 Server running on port ${port}`));
}