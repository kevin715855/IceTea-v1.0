const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Dunglamkh0n!nh", 
    database: "myapp",
});

console.log("🔍 Đang kiểm tra database...\n");

db.connect(err => {
    if (err) {
        console.error("❌ Lỗi kết nối MySQL:", err.message);
        console.log("\n💡 Hướng dẫn:");
        console.log("1. Đảm bảo MySQL đang chạy");
        console.log("2. Kiểm tra username/password trong file");
        console.log("3. Tạo database: CREATE DATABASE myapp;");
        process.exit(1);
    }
    console.log("✅ Kết nối MySQL thành công!\n");

    // Kiểm tra bảng users
    db.query("SELECT COUNT(*) as count FROM users", (err, result) => {
        if (err) {
            console.error("❌ Bảng 'users' chưa tồn tại!");
            console.log("💡 Chạy: mysql -u root -p < backend/database/create_tables.sql\n");
        } else {
            console.log(`✅ Bảng 'users' OK - Có ${result[0].count} user\n`);
            
            // Hiển thị danh sách users
            db.query("SELECT id, username, role FROM users", (err, users) => {
                if (!err && users.length > 0) {
                    console.log("👥 Danh sách users:");
                    users.forEach(u => {
                        console.log(`   - ID: ${u.id}, Username: ${u.username}, Role: ${u.role}`);
                    });
                    console.log("");
                }
            });
        }
    });

    // Kiểm tra bảng scans
    db.query("SELECT COUNT(*) as count FROM scans", (err, result) => {
        if (err) {
            console.error("❌ Bảng 'scans' chưa tồn tại!");
            console.log("💡 Chạy: mysql -u root -p < backend/database/create_tables.sql\n");
        } else {
            console.log(`✅ Bảng 'scans' OK - Có ${result[0].count} bản ghi\n`);
            
            // Hiển thị 5 scan gần nhất
            const sql = `
                SELECT s.id, s.content, u.username, s.timestamp 
                FROM scans s 
                LEFT JOIN users u ON s.user_id = u.id 
                ORDER BY s.timestamp DESC 
                LIMIT 5
            `;
            db.query(sql, (err, scans) => {
                if (!err && scans.length > 0) {
                    console.log("📊 5 scan gần nhất:");
                    scans.forEach(s => {
                        console.log(`   - ID: ${s.id}, Content: ${s.content}, User: ${s.username || 'N/A'}`);
                    });
                    console.log("");
                }
            });
        }

        // Đóng kết nối sau khi kiểm tra xong
        setTimeout(() => {
            db.end();
            console.log("✅ Database sẵn sàng sử dụng!\n");
        }, 1000);
    });
});
