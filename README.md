# IceTea Scanner v1.0

QR/Barcode scanner application with Admin & Staff roles.

## 🚀 Quick Start

### Backend Setup
```bash
cd backend
npm install
node index.js  # Runs on http://localhost:5000
```

### Frontend Setup  
```bash
cd frontend
npm install
npm run dev  # Runs on http://localhost:5173
```

### Database Setup
```bash
mysql -u root -p
# Password: 123456

CREATE DATABASE IF NOT EXISTS myapp;
mysql -u root -pDunglamkh0n!nh myapp < backend/database/create_tables.sql
```

## 👤 Login Credentials

**Admin**
- Username: `admin`
- Password: `123456`
- Access: Admin Dashboard, all user/scan management

**Staff**
- Username: `staff`
- Password: `123456`
- Access: QR scanning, own scan records only

## 📱 Features

- **Authentication**: Login/logout with role-based access
- **QR/Barcode Scanning**: Real-time camera scanning
- **Admin Dashboard**: User/scan management, statistics
- **Staff Dashboard**: Personal scan records, edit capability
- **Database**: Automatic user creation on first scan

## 🔗 API Endpoints

### Public
- `POST /api/scans` - Create scan record

### Admin Only (`/api/admin/`)
- `GET /scans` - All scans
- `DELETE /scans/:id` - Delete scan
- `GET /users` - All users
- `POST /users` - Create user
- `PUT /users/:id` - Update user
- `DELETE /users/:id` - Delete user
- `GET /stats` - Statistics

### Staff
- `GET /api/scans/my` - User's scans
- `PUT /api/scans/:id` - Update own scan

## 📊 Tech Stack

**Backend:** Node.js, Express, MySQL
**Frontend:** React 18, Vite, Tailwind CSS
**Scanning:** @zxing/library
**HTTP:** Axios, CORS

## 🔐 Authorization

### Admin Permissions
✅ View all scans  
✅ Delete any scan  
✅ Manage users (CRUD)  
✅ View statistics  

### Staff Permissions
✅ Scan QR/Barcode  
✅ View own scans  
✅ Edit own scans  
❌ Cannot access admin features  

## 📁 Project Structure

```
backend/
├── index.js              # Main server
├── package.json
├── middleware/auth.js    # Auth middleware
└── database/
    ├── create_tables.sql
    └── seed_data.sql

frontend/
├── src/
│   ├── App.jsx
│   ├── components/       # Reusable UI components
│   ├── pages/           # Page components
│   ├── services/        # API services
│   ├── hooks/           # Custom hooks (useCamera, useScanner)
│   ├── utils/           # Utilities
│   ├── context/         # AuthContext
│   └── constants/       # Config
├── package.json
└── vite.config.js
```

## 🔧 Database Schema

**users**
```sql
id (PK) | username (UNIQUE) | password | role | created_at
```

**scans**
```sql
id (PK) | content | user_id (FK) | timestamp | created_at
```

## ⚠️ Troubleshooting

### Import path errors in frontend
Fix paths from `../components/common` to `../../utils/...` etc.

### PostCSS error
Rename `postcss.config.js` to `postcss.config.cjs`

### Database connection failed
- Check MySQL is running
- Verify credentials in `backend/index.js`
- Run database setup commands above

### Camera not working
- Grant browser permission
- Use localhost or HTTPS
- Check browser compatibility (@zxing/library)

## 📝 Notes

- Backend code optimized with async/await
- Frontend uses path aliases (`@/components`, `@/hooks`, etc.)
- All components have PropTypes validation
- Database auto-creates missing users on first scan
- Token-based auth (development - fake tokens)

## 🚀 Production TODOs

1. Implement real JWT tokens with expiration
2. Hash passwords with bcrypt
3. Add rate limiting
4. Add input validation
5. Use HTTPS
6. Add environment variables
7. Add proper error logging

---

**Default Admin:** username=`admin`, password=`123456`  
**Default Staff:** username=`staff`, password=`123456`  
**Port Backend:** 5000  
**Port Frontend:** 5173
