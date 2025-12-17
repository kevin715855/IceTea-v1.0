const mysql = require("mysql2");
const bcrypt = require("bcrypt");
const dotenv = require("dotenv");

dotenv.config();

const db = mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "myapp",
});

console.log("🔐 Đang reset mật khẩu admin...\n");

db.connect(async (err) => {
    if (err) {
        console.error("❌ Lỗi kết nối MySQL:", err.message);
        process.exit(1);
    }

    try {
        // Hash password "123456"
        const hashedPassword = await bcrypt.hash("123456", 10);
        console.log("✅ Đã tạo hash mới cho mật khẩu '123456'");
        console.log("Hash:", hashedPassword, "\n");

        // Update admin password
        db.query(
            "UPDATE users SET password = ? WHERE username = 'admin'",
            [hashedPassword],
            (err, result) => {
                if (err) {
                    console.error("❌ Lỗi update mật khẩu:", err.message);
                } else if (result.affectedRows === 0) {
                    console.log("⚠️ Không tìm thấy user 'admin'");
                } else {
                    console.log("✅ Đã reset mật khẩu admin thành công!");
                    console.log("📌 Username: admin");
                    console.log("📌 Password: 123456\n");
                }
                db.end();
            }
        );
    } catch (error) {
        console.error("❌ Lỗi:", error.message);
        db.end();
    }
});
