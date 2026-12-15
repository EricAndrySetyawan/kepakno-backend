# Catering UMKM - REST API Backend

Dokumentasi lengkap REST API Backend untuk Sistem Manajemen Catering UMKM berbasis MySQL dan Node.js/Express.

## 📚 Table of Contents

- [Fitur Utama](#fitur-utama)
- [Tech Stack](#tech-stack)
- [Instalasi Cepat](#instalasi-cepat)
- [Dokumentasi Lengkap](#dokumentasi-lengkap)
- [Status Implementasi](#status-implementasi)
- [API Endpoints Summary](#api-endpoints-summary)

---

## ✨ Fitur Utama

### 🔐 Authentication & Security
- JWT-based authentication dengan access & refresh tokens
- Role-based access control (Admin, Customer)
- Password hashing dengan bcryptjs
- Rate limiting pada sensitive endpoints
- Security event logging
- Admin action logging

### 👤 User Management
- User registration & login
- Profile management dengan foto upload
- Multiple address management
- Admin user management dengan soft delete
- User statistics tracking

### 📦 Product Management
- Paket catering management (Harian, Mingguan, Bulanan)
- Menu harian dengan kategori
- Stock management
- Soft delete untuk archived items
- Product statistics

### 📅 Subscription System
- User subscriptions dengan berbagai durasi
- Pause/Resume subscriptions
- Subscription renewal
- Pause tracking dengan date ranges
- Subscription status history

### 🛒 Ordering System
- Complex order creation dengan multiple items
- Auto-invoice generation
- Stock validation dan decrement
- Voucher code validation
- Order status tracking dengan history
- Order cancellation dengan user-level control

### 💳 Payment System
- Payment proof upload
- Payment verification (admin)
- Transaction-based status updates
- Multiple payment method support
- Payment statistics

### 🗄️ Database
- 30+ normalized tables
- Transaction support untuk data consistency
- Automatic table creation on startup
- Connection pooling untuk optimal performance
- Soft delete implementation
- Status history tracking

### 🔧 Advanced Features
- File upload dengan validation (Multer)
- Pagination untuk semua list endpoints
- Error handling standardized
- CORS-enabled untuk cross-origin requests
- Health check endpoint
- Graceful shutdown handling

---

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js 14+
- **Framework**: Express.js 4.x
- **Language**: JavaScript (ES6+)

### Database
- **DBMS**: MySQL 8.0 / MariaDB 10.4+
- **Connection Pool**: mysql2/promise
- **Query Pattern**: Parameterized queries (SQL Injection prevention)

### Authentication & Security
- **Auth**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Security Headers**: helmet
- **Rate Limiting**: express-rate-limit
- **CORS**: cors middleware

### File Upload & Validation
- **Upload Handler**: Multer
- **Input Validation**: express-validator
- **UUID Filenames**: uuid library

### Utilities
- **Date/Time**: moment-timezone (Asia/Jakarta)
- **HTTP Logging**: morgan
- **Environment Config**: dotenv
- **Async HTTP Calls**: Automatic with await/async

---

## ⚡ Instalasi Cepat

### 1. Prerequisites

```bash
# Verify Node.js installed
node --version  # v14 atau lebih tinggi
npm --version   # v6 atau lebih tinggi

# Verify MySQL running
mysql --version
```

### 2. Clone/Copy Repository

```bash
# Copy files ke folder project
cd /path/to/catering-api
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Setup Environment

```bash
# Copy template
cp .env.example .env

# Edit dengan editor favorit
nano .env  # atau gunakan IDE
```

**Required environment variables**:
```env
# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=catering_umkm
DB_PORT=3306

# Server
PORT=3000
NODE_ENV=development

# JWT
JWT_SECRET=your-secret-key-here-min-32-chars

# Optional
JWT_ACCESS_EXPIRY=7d
JWT_REFRESH_EXPIRY=30d
TIMEZONE=Asia/Jakarta
```

### 5. Create Database

```bash
mysql -u root -p -e "CREATE DATABASE catering_umkm CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

### 6. Start Server

```bash
# Development (dengan auto-reload)
npm run dev

# Production
npm start

# Server akan running di http://localhost:3000
```

### 7. Verify Installation

```bash
# Health check
curl http://localhost:3000/api/health

# Response expected:
# { "success": true, "message": "Server healthy", ... }
```

---

## 📖 Dokumentasi Lengkap

### Panduan Pengguna

| Document | Deskripsi |
|----------|-----------|
| [QUICK_START.md](./QUICK_START.md) | Setup cepat dan testing API (5 menit) |
| [DATABASE_SETUP.md](./DATABASE_SETUP.md) | Konfigurasi database lengkap & SQL queries |
| [API_TESTING.md](./API_TESTING.md) | Contoh API calls dengan cURL & Postman |
| [DEPLOYMENT.md](./DEPLOYMENT.md) | Deployment ke production (VPS/Docker/Cloud) |
| [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) | FAQ & solusi error umum |
| [IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md) | Status implementasi semua fitur |

### Development Documentation

| File | Tujuan |
|------|--------|
| src/config/db.js | Database schema & connection pool |
| src/middleware/* | Authentication, validation, error handling |
| src/services/* | Business logic & database queries |
| src/controllers/* | Request handlers & response formatting |
| src/routes/* | API endpoint definitions |
| src/helpers/* | Utility functions (JWT, validation, dates) |

---

## ✅ Status Implementasi

### Completed Features ✓

- [x] **Authentication**: Register, login, logout, refresh token, get me
- [x] **User Management**: Profile, addresses, admin user management
- [x] **Paket Management**: CRUD dengan soft delete, statistics
- [x] **Menu Management**: CRUD, stock tracking, date-based filtering
- [x] **Kategori Management**: CRUD dengan usage validation
- [x] **Langganan**: Create, pause, resume, cancel, renew, statistics
- [x] **Pesanan**: Create (complex), cancel, status updates, auto-invoice
- [x] **Pembayaran**: Create, verify, statistics
- [x] **Database**: 30+ tables dengan proper relationships
- [x] **Security**: JWT, rate limiting, input validation, HTTPS-ready
- [x] **Error Handling**: Standardized responses & logging
- [x] **File Upload**: Profile photos, payment proofs
- [x] **Pagination**: Semua list endpoints
- [x] **Soft Delete**: User, paket, menu
- [x] **Transactions**: Payment verification, order creation

### Roadmap Features (Optional)

- [ ] Pengiriman & Driver Management
- [ ] Refund System
- [ ] Rating & Review
- [ ] Wishlist
- [ ] Notifikasi
- [ ] Voucher & Promo Banner (Partial - dalam order)
- [ ] Customer Support Tickets
- [ ] Admin Dashboard
- [ ] Payment Gateway Integration (Midtrans/Xendit)
- [ ] Email Notifications
- [ ] SMS Notifications
- [ ] Jadwal Operasional Management
- [ ] API Keys Management

---

## 🔌 API Endpoints Summary

### Authentication (5 endpoints)
```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
POST   /api/auth/refresh-token
GET    /api/auth/me
```

### User Profile (6 endpoints)
```
GET    /api/users/profile
PUT    /api/users/profile
GET    /api/users/alamat
POST   /api/users/alamat
PUT    /api/users/alamat/:id
DELETE /api/users/alamat/:id
```

### Admin User Management (7 endpoints)
```
GET    /api/admin/users
GET    /api/admin/users/:id
POST   /api/admin/users
PUT    /api/admin/users/:id
DELETE /api/admin/users/:id
PATCH  /api/admin/users/:id/restore
PATCH  /api/admin/users/:id/reset-password
```

### Paket Management (5 endpoints)
```
GET    /api/paket
GET    /api/paket/:id
POST   /api/paket (Admin)
PUT    /api/paket/:id (Admin)
DELETE /api/paket/:id (Admin)
```

### Menu Management (5 endpoints)
```
GET    /api/menu
GET    /api/menu/:id
POST   /api/menu (Admin)
PUT    /api/menu/:id (Admin)
DELETE /api/menu/:id (Admin)
```

### Kategori Management (5 endpoints)
```
GET    /api/kategori
GET    /api/kategori/:id
POST   /api/kategori (Admin)
PUT    /api/kategori/:id (Admin)
DELETE /api/kategori/:id (Admin)
```

### Langganan Management (8 endpoints)
```
GET    /api/langganan
GET    /api/langganan/:id
POST   /api/langganan
POST   /api/langganan/:id/pause
POST   /api/langganan/:id/resume
POST   /api/langganan/:id/cancel
POST   /api/langganan/:id/renew
GET    /api/langganan/admin/stats (Admin)
```

### Pesanan Management (7 endpoints)
```
GET    /api/pesanan
GET    /api/pesanan/:id
POST   /api/pesanan
PATCH  /api/pesanan/:id/cancel
GET    /api/pesanan/admin/all (Admin)
GET    /api/pesanan/admin/stats (Admin)
PATCH  /api/pesanan/admin/:id/status (Admin)
```

### Pembayaran Management (5 endpoints)
```
GET    /api/pembayaran/:pesanan_id
POST   /api/pembayaran/:pesanan_id
PATCH  /api/pembayaran/admin/:id/verifikasi (Admin)
GET    /api/pembayaran/admin/all (Admin)
GET    /api/pembayaran/admin/stats (Admin)
```

### System (1 endpoint)
```
GET    /api/health
```

**Total: 56+ endpoints implemented**

---

## 📊 Database Schema

### Core Tables (30+)

**User Management**
- `users` - User accounts dengan role & status
- `user_sessions` - Login sessions tracking
- `alamat_tambahan` - Multiple addresses per user
- `api_keys` - API key management

**Subscription**
- `langganan` - Subscriptions
- `pause_langganan` - Pause periods tracking
- `subscription_renewal` - Renewal history

**Products**
- `paket_catering` - Catering packages
- `kategori_menu` - Menu categories
- `menu_harian` - Daily menu items
- `jadwal_operasional` - Operating hours

**Orders & Payments**
- `pesanan` - Orders
- `detail_pesanan` - Order line items
- `riwayat_status_pesanan` - Status change history
- `invoice` - Invoice records
- `pembayaran` - Payment records
- `payment_gateway` - Payment provider logs
- `refund` - Refund requests

**Delivery**
- `driver` - Driver accounts
- `pengiriman` - Delivery records

**Marketing**
- `voucher` - Discount vouchers
- `promo_banner` - Promotional banners

**Ratings & Reviews**
- `rating` - Product ratings & reviews
- `wishlist` - User wishlists

**Notifications & Support**
- `notifikasi` - User notifications
- `customer_support` - Support tickets

**Admin & Logs**
- `admin_logs` - Admin action audit log
- `security_logs` - Security event log
- `analytics_event` - Event tracking

---

## 🔐 Security Features

| Feature | Implementation |
|---------|-----------------|
| **Authentication** | JWT dengan access/refresh tokens |
| **Authorization** | Role-based access control |
| **Password Security** | bcryptjs hashing dengan salt rounds 10 |
| **Data Validation** | express-validator untuk all inputs |
| **SQL Injection** | Parameterized queries |
| **Rate Limiting** | 5 login/min, 100 API/15min, 10 sensitive/min |
| **CORS** | Configurable allowed origins |
| **HTTPS** | Ready untuk SSL/TLS |
| **Headers** | Security headers via helmet |
| **Logging** | Admin actions & security events |
| **Soft Delete** | Data recovery capability |
| **Transactions** | Data consistency untuk critical operations |

---

## 🚀 Performance Optimizations

- **Connection Pooling**: Max 10 connections default
- **Pagination**: Semua list endpoints
- **Indexing**: Strategic indexes on frequently queried columns
- **Query Optimization**: Efficient JOIN queries
- **Caching Ready**: Architecture supports Redis integration
- **Async Operations**: All I/O operations with async/await
- **Error Handling**: Fail-fast pattern
- **Graceful Shutdown**: Proper resource cleanup

---

## 📝 Response Format

### Success Response (2xx)

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {
    // Response data here
  },
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "totalPages": 5
  }
}
```

### Error Response (4xx, 5xx)

```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

### Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request successful |
| 201 | Created - Resource created |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Invalid/missing token |
| 403 | Forbidden - No permission |
| 404 | Not Found - Resource not found |
| 409 | Conflict - Duplicate/constraint |
| 422 | Unprocessable Entity - Validation error |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Server Error - Internal error |

---

## 📁 Project Structure

```
backend/
├── src/
│   ├── app.js                          # Express app entry point
│   ├── config/
│   │   └── db.js                       # Database config & schema
│   ├── middleware/                     # Express middleware
│   │   ├── index.js
│   │   ├── authMiddleware.js
│   │   ├── adminMiddleware.js
│   │   ├── uploadMiddleware.js
│   │   ├── rateLimitMiddleware.js
│   │   ├── logAdminAction.js
│   │   └── errorHandler.js
│   ├── routes/                         # API routes
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── adminUserRoutes.js
│   │   ├── paketRoutes.js
│   │   ├── menuRoutes.js
│   │   ├── kategoriRoutes.js
│   │   ├── langgananRoutes.js
│   │   ├── pesananRoutes.js
│   │   └── pembayaranRoutes.js
│   ├── controllers/                    # Request handlers
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── adminUserController.js
│   │   ├── paketMenuKategoriController.js
│   │   ├── langgananController.js
│   │   ├── pesananController.js
│   │   └── pembayaranController.js
│   ├── services/                       # Business logic
│   │   ├── authService.js
│   │   ├── userService.js
│   │   ├── adminUserService.js
│   │   ├── paketService.js
│   │   ├── menuService.js
│   │   ├── kategoriService.js
│   │   ├── langgananService.js
│   │   ├── pesananService.js
│   │   └── pembayaranService.js
│   ├── helpers/                        # Utility functions
│   │   ├── index.js
│   │   ├── tokenHelper.js
│   │   ├── validationHelper.js
│   │   └── dateHelper.js
│   └── models/                         # Models (for future ORM)
├── uploads/                            # File upload directory
│   ├── profile/
│   ├── payment/
│   └── banner/
├── logs/                               # Application logs
├── package.json                        # Dependencies
├── .env.example                        # Environment template
├── .gitignore                          # Git ignore rules
├── README.md                           # This file
├── QUICK_START.md                      # Quick setup guide
├── DATABASE_SETUP.md                   # Database guide
├── API_TESTING.md                      # Testing guide
├── DEPLOYMENT.md                       # Deployment guide
├── TROUBLESHOOTING.md                  # FAQ & fixes
└── IMPLEMENTATION_SUMMARY.md           # Feature status
```

---

## 🎯 Next Steps

### Untuk Quick Start
1. Follow [QUICK_START.md](./QUICK_START.md) (5 menit setup)
2. Test endpoints dengan curl atau Postman
3. Check [DATABASE_SETUP.md](./DATABASE_SETUP.md) untuk initial data

### Untuk Development
1. Review [src/services](./src/services) untuk business logic
2. Review [API_TESTING.md](./API_TESTING.md) untuk complete API reference
3. Customize di `.env` untuk kebutuhan lokal

### Untuk Production
1. Review [DEPLOYMENT.md](./DEPLOYMENT.md) untuk production setup
2. Check security configuration
3. Setup monitoring & backups
4. Enable HTTPS/SSL

### Untuk Troubleshooting
1. Check [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) untuk common issues
2. Review logs di console atau database
3. Test dengan provided curl commands

---

## 🤝 Support & Contribution

### Getting Help
- Check [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) first
- Review error logs di console
- Check database schema di [src/config/db.js](./src/config/db.js)
- Test dengan curl commands di [API_TESTING.md](./API_TESTING.md)

### Reporting Issues
Include:
- Error message & stack trace
- Steps to reproduce
- Database query used
- Environment configuration

### Feature Requests
See [IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md) untuk planned features.

---

## 📜 License

Proprietary - All Rights Reserved

---

## 📞 Contact

**Development**: Made with ❤️ for Catering UMKM

**Status**: Production Ready (v1.0.0)
**Last Updated**: 2024
**Support**: See [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)

---

## 🙏 Acknowledgments

Built with:
- Express.js
- MySQL
- JWT
- And ❤️ community

---

**Ready to get started?** 👉 Start with [QUICK_START.md](./QUICK_START.md)

