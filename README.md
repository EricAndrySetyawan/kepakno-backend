# Catering UMKM - REST API Backend

REST API backend lengkap untuk aplikasi Catering UMKM berbasis Node.js, Express.js, dan MySQL.

## 📋 Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Teknologi yang Digunakan](#teknologi-yang-digunakan)
- [Instalasi](#instalasi)
- [Konfigurasi Environment](#konfigurasi-environment)
- [Menjalankan Server](#menjalankan-server)
- [Struktur Folder](#struktur-folder)
- [Dokumentasi API](#dokumentasi-api)
- [Authentication](#authentication)
- [Response Format](#response-format)

## ✨ Fitur Utama

### 🔐 Autentikasi & Autorisasi
- Registrasi dan login dengan JWT
- Role-based access control (Admin & Pelanggan)
- Refresh token untuk memperpanjang session
- Security logs untuk tracking login

### 👤 User Management
- Profil user dengan foto
- Multi-alamat untuk pengiriman
- Soft delete untuk user
- Admin dapat manage user

### 📦 Paket Catering
- CRUD paket (harian, mingguan, bulanan)
- Harga dinamis per jenis paket
- Soft delete

### 🍽️ Menu Harian
- CRUD menu dengan kategori
- Tracking stok per menu
- Filter berdasarkan tanggal dan paket

### 📅 Langganan
- Buat langganan baru
- Pause/resume langganan
- Perpanjangan otomatis
- Tracking status langganan

### 🛒 Pesanan
- Membuat pesanan dari menu
- Tracking status pesanan
- Invoice otomatis
- Detail pesanan dengan subtotal

### 💳 Pembayaran
- Multiple metode pembayaran (transfer, cash, e-wallet)
- Upload bukti pembayaran
- Verifikasi pembayaran oleh admin
- Integration dengan payment gateway (Midtrans/Xendit)

### 🚚 Pengiriman
- Assign driver ke pesanan
- Tracking status pengiriman
- Konfirmasi penerimaan

### 💸 Refund
- Ajukan refund untuk pesanan
- Admin approval refund
- Tracking status refund

### ⭐ Rating & Review
- Rating pesanan setelah selesai
- View rating produk

### 🎟️ Voucher & Promo
- Create voucher dengan diskon
- Validasi kode voucher
- Promo banner

### 🔔 Notifikasi
- Real-time notifications
- Tracking status read/unread

### 📊 Admin Dashboard
- Dashboard dengan statistik
- Admin logs untuk audit trail
- Security logs

## 🛠️ Teknologi yang Digunakan

- **Runtime**: Node.js v14+
- **Framework**: Express.js 4.x
- **Database**: MySQL/MariaDB 10.4+
- **Authentication**: JWT (access token + refresh token)
- **File Upload**: Multer
- **Validasi**: express-validator
- **Password Hashing**: bcryptjs
- **Cors & Security**: cors, helmet
- **Logging**: morgan
- **Rate Limiting**: express-rate-limit

## 💻 Instalasi

### Prerequisites
- Node.js v14 atau lebih tinggi
- MySQL/MariaDB v10.4 atau lebih tinggi
- npm atau yarn

### Step 1: Clone atau Download Project

```bash
cd backend
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Setup Database

1. Buat database baru:
```sql
CREATE DATABASE catering_umkm CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. Database tables akan otomatis dibuat saat server pertama kali dijalankan.

### Step 4: Konfigurasi Environment

Copy file `.env.example` ke `.env` dan sesuaikan:

```bash
cp .env.example .env
```

Edit file `.env` dengan nilai yang sesuai dengan setup lokal Anda.

## ⚙️ Konfigurasi Environment

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=catering_umkm
DB_PORT=3306

# Server Configuration
PORT=3000
NODE_ENV=development
API_URL=http://localhost:3000

# JWT Configuration
JWT_SECRET=your-secret-key-here
JWT_REFRESH_SECRET=your-refresh-secret-key
JWT_EXPIRE=7d
JWT_REFRESH_EXPIRE=30d

# File Upload
MAX_FILE_SIZE=5242880

# Timezone
TIMEZONE=Asia/Jakarta
```

## 🚀 Menjalankan Server

### Development Mode (dengan auto-reload)

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

Server akan berjalan di `http://localhost:3000`

### Health Check

```bash
curl http://localhost:3000/api/health
```

## 📂 Struktur Folder

```
src/
├── app.js                          # Entry point Express
├── config/
│   └── db.js                       # Database connection & pool
├── middleware/
│   ├── authMiddleware.js           # JWT verification
│   ├── adminMiddleware.js          # Role checking
│   ├── uploadMiddleware.js         # Multer configuration
│   ├── rateLimitMiddleware.js      # Rate limiting
│   ├── logAdminAction.js           # Admin action logging
│   └── errorHandler.js             # Global error handler
├── routes/
│   ├── authRoutes.js               # Authentication endpoints
│   ├── userRoutes.js               # User profile endpoints
│   ├── adminUserRoutes.js          # Admin user management
│   ├── paketRoutes.js              # Paket catering endpoints
│   ├── menuRoutes.js               # Menu harian endpoints
│   └── kategoriRoutes.js           # Kategori endpoints
├── controllers/
│   ├── authController.js           # Auth logic
│   ├── userController.js           # User logic
│   ├── adminUserController.js      # Admin user logic
│   └── paketMenuKategoriController.js
├── services/
│   ├── authService.js              # Auth business logic
│   ├── userService.js              # User business logic
│   ├── adminUserService.js         # Admin user business logic
│   ├── paketService.js             # Paket business logic
│   ├── menuService.js              # Menu business logic
│   └── kategoriService.js          # Kategori business logic
├── helpers/
│   ├── tokenHelper.js              # JWT utilities
│   ├── validationHelper.js         # Validation rules
│   └── dateHelper.js               # Date utilities
├── models/                         # Database models (if using ORM)
└── utils/                          # Utility functions
```

## 📚 Dokumentasi API

### 🔐 Authentication

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "nama_lengkap": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "nomor_hp": "081234567890",
  "alamat": "Jl. Contoh No. 123"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

Response:
```json
{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "user": {
      "user_id": 1,
      "email": "john@example.com",
      "nama_lengkap": "John Doe",
      "role": "pelanggan"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <access_token>
```

#### Logout
```http
POST /api/auth/logout
Authorization: Bearer <access_token>
```

#### Refresh Token
```http
POST /api/auth/refresh-token
Content-Type: application/json

{
  "refreshToken": "<refresh_token>"
}
```

### 👤 User Profile

#### Get Profile
```http
GET /api/users/profile
Authorization: Bearer <access_token>
```

#### Update Profile
```http
PUT /api/users/profile
Authorization: Bearer <access_token>
Content-Type: multipart/form-data

{
  "nama_lengkap": "John Updated",
  "nomor_hp": "081987654321",
  "alamat": "Jl. Baru No. 456",
  "foto_profil": <file>
}
```

### 📬 Alamat Tambahan

#### Get All Addresses
```http
GET /api/users/alamat
Authorization: Bearer <access_token>
```

#### Create Address
```http
POST /api/users/alamat
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "label_alamat": "Rumah",
  "alamat": "Jl. Contoh No. 123",
  "catatan": "Sebelah rumah kuning",
  "is_default": true
}
```

#### Update Address
```http
PUT /api/users/alamat/:id
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "label_alamat": "Kantor",
  "alamat": "Jl. Kantor No. 789",
  "is_default": false
}
```

#### Delete Address
```http
DELETE /api/users/alamat/:id
Authorization: Bearer <access_token>
```

#### Set Default Address
```http
PATCH /api/users/alamat/:id/default
Authorization: Bearer <access_token>
```

### 📦 Paket Catering

#### Get All Pakets
```http
GET /api/paket?page=1&limit=10&jenis_paket=harian
```

#### Get Paket Detail
```http
GET /api/paket/:id
```

#### Create Paket (Admin)
```http
POST /api/admin/paket
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "nama_paket": "Paket Harian Premium",
  "jenis_paket": "harian",
  "harga": 50000,
  "deskripsi": "Paket harian dengan menu pilihan premium"
}
```

#### Update Paket (Admin)
```http
PUT /api/admin/paket/:id
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "harga": 55000
}
```

#### Delete Paket (Admin)
```http
DELETE /api/admin/paket/:id
Authorization: Bearer <admin_token>
```

### 🍽️ Menu Harian

#### Get Menu
```http
GET /api/menu?page=1&limit=10&tanggal=2024-01-15&paket_id=1&kategori_id=1
```

#### Get Menu Detail
```http
GET /api/menu/:id
```

#### Create Menu (Admin)
```http
POST /api/admin/menu
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "paket_id": 1,
  "kategori_id": 1,
  "tanggal_menu": "2024-01-15",
  "nama_menu": "Nasi Kuning",
  "deskripsi": "Nasi kuning dengan telur dadar",
  "harga_menu": 15000,
  "stok": 20
}
```

#### Update Menu (Admin)
```http
PUT /api/admin/menu/:id
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "stok": 25
}
```

#### Delete Menu (Admin)
```http
DELETE /api/admin/menu/:id
Authorization: Bearer <admin_token>
```

### 🏷️ Kategori Menu

#### Get All Kategoris
```http
GET /api/kategori
```

#### Create Kategori (Admin)
```http
POST /api/admin/kategori
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "nama_kategori": "Hidangan Utama"
}
```

#### Update Kategori (Admin)
```http
PUT /api/admin/kategori/:id
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "nama_kategori": "Menu Utama"
}
```

#### Delete Kategori (Admin)
```http
DELETE /api/admin/kategori/:id
Authorization: Bearer <admin_token>
```

## 🔐 Authentication

### Bearer Token
Semua request yang memerlukan autentikasi harus include header:

```
Authorization: Bearer <access_token>
```

### Token Expiration
- **Access Token**: 7 hari (configurable via `JWT_EXPIRE`)
- **Refresh Token**: 30 hari (configurable via `JWT_REFRESH_EXPIRE`)

### Rate Limiting
- **Login**: Max 5 attempts per minute per IP
- **General API**: Max 100 requests per 15 minutes per IP

## 📤 Response Format

### Success Response
```json
{
  "success": true,
  "message": "Berhasil mengambil data",
  "data": {
    // ... data here
  }
}
```

### Success Response dengan Pagination
```json
{
  "success": true,
  "message": "Berhasil mengambil data",
  "data": [
    // ... array of data
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Pesan error",
  "errors": [
    {
      "field": "email",
      "message": "Email tidak valid"
    }
  ]
}
```

### HTTP Status Codes
- `200` - OK
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `422` - Unprocessable Entity
- `429` - Too Many Requests
- `500` - Internal Server Error

## 📝 Catatan Penting

1. **Database Connection**: Pastikan MySQL/MariaDB sudah running sebelum start server
2. **Environment Variables**: Selalu set `.env` file dengan nilai yang benar
3. **Password Hashing**: Semua password di-hash dengan bcryptjs
4. **Rate Limiting**: Implemented untuk mencegah abuse
5. **CORS**: Enabled untuk development, configure untuk production
6. **File Upload**: Max size 5MB, support JPEG/PNG/WebP/GIF
7. **Timezone**: Set ke Asia/Jakarta, bisa di-configure via `.env`

## 🔍 Troubleshooting

### Database Connection Error
```
Solution: Pastikan credentials di .env sesuai dengan MySQL setup
```

### Port Already in Use
```bash
# Gunakan port lain
PORT=3001 npm start
```

### Module Not Found
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

## 📞 Support

Untuk pertanyaan atau issues, silakan hubungi developer atau buka issue di repository.

## 📄 License

MIT License - Semua hak dilindungi.

---

**Last Updated**: 2024
**Version**: 1.0.0
