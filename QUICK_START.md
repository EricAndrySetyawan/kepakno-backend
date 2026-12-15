# Quick Start Guide

Panduan cepat untuk setup dan menjalankan Catering UMKM API Backend.

## ⚡ Setup Cepat (5 Menit)

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Database
Buat database baru di MySQL/MariaDB:
```sql
CREATE DATABASE catering_umkm CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. Konfigurasi Environment
Copy `.env.example` ke `.env`:
```bash
cp .env.example .env
```

Edit `.env` dengan nilai lokal Anda:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=catering_umkm
DB_PORT=3306

PORT=3000
JWT_SECRET=your-secret-key-here
```

### 4. Jalankan Server
```bash
npm run dev
```

Server akan berjalan di `http://localhost:3000`

### 5. Cek Health
```bash
curl http://localhost:3000/api/health
```

## 📝 Testing API

### Postman Collection

Import file Postman collection (jika tersedia) atau buat manual:

#### 1. Register User
```
POST http://localhost:3000/api/auth/register
Content-Type: application/json

{
  "nama_lengkap": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "nomor_hp": "081234567890",
  "alamat": "Jl. Contoh No. 123"
}
```

Response:
```json
{
  "success": true,
  "message": "Registrasi berhasil",
  "data": {
    "user": {
      "user_id": 1,
      "email": "john@example.com",
      "nama_lengkap": "John Doe",
      "role": "pelanggan"
    }
  }
}
```

#### 2. Login
```
POST http://localhost:3000/api/auth/login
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
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Simpan `accessToken` untuk request berikutnya**

#### 3. Get Profile
```
GET http://localhost:3000/api/users/profile
Authorization: Bearer <accessToken>
```

#### 4. Create Paket (Admin)
Pertama, create admin user melalui database langsung atau modify registered user ke admin role.

```
POST http://localhost:3000/api/paket
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "nama_paket": "Paket Harian Premium",
  "jenis_paket": "harian",
  "harga": 50000,
  "deskripsi": "Paket harian dengan menu pilihan premium"
}
```

#### 5. Get Pakets
```
GET http://localhost:3000/api/paket?page=1&limit=10
```

#### 6. Create Kategori (Admin)
```
POST http://localhost:3000/api/kategori
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "nama_kategori": "Hidangan Utama"
}
```

#### 7. Create Menu (Admin)
```
POST http://localhost:3000/api/menu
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

## 🛠️ Troubleshooting

### Port Already in Use
```bash
PORT=3001 npm run dev
```

### Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:3306

Solution:
- Pastikan MySQL/MariaDB running
- Cek credentials di .env
- Cek port database (default 3306)
```

### Module Not Found
```bash
rm -rf node_modules package-lock.json
npm install
```

### Migrations/Database Tables Not Created
Tables akan otomatis dibuat saat server pertama kali dijalankan.
Jika ada error, check console untuk detail error.

## 📱 Frontend Integration

### Base URL
```javascript
const API_URL = 'http://localhost:3000/api';
```

### Auth Header
```javascript
const headers = {
  'Authorization': `Bearer ${accessToken}`,
  'Content-Type': 'application/json'
};
```

### Token Refresh
```javascript
// Ketika accessToken expired, gunakan refreshToken
const response = await fetch(`${API_URL}/auth/refresh-token`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ refreshToken })
});

const data = await response.json();
if (data.success) {
  // Simpan accessToken yang baru
  localStorage.setItem('accessToken', data.data.accessToken);
}
```

## 🔐 Security Notes

1. **JWT Secret**: Ubah `JWT_SECRET` dengan nilai random yang aman di production
2. **CORS**: Configure CORS untuk domain frontend yang sesuai di production
3. **HTTPS**: Gunakan HTTPS di production
4. **Password**: Minimum 6 karakter, di-hash dengan bcryptjs
5. **Rate Limiting**: Sudah enabled untuk login dan general API

## 📚 Dokumentasi Lengkap

Lihat [README.md](./README.md) untuk dokumentasi lengkap API dan fitur.

## 🆘 Mendapatkan Help

1. Check console log untuk error details
2. Review dokumentasi API di README.md
3. Check database schema di `src/config/db.js`

---

**Status**: Ready to use ✓
**Version**: 1.0.0
