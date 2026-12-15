# API Testing Guide

Panduan lengkap untuk testing REST API Catering UMKM menggunakan cURL atau Postman.

## 🛠️ Testing Tools

### Option 1: cURL (Command Line)
```bash
# Sederhana untuk quick testing
curl -X GET http://localhost:3000/api/health
```

### Option 2: Postman
1. Download Postman: https://www.postman.com/downloads/
2. Import collection (jika tersedia)
3. Set environment variables

### Option 3: Insomnia
1. Download Insomnia: https://insomnia.rest/
2. Create requests
3. Run collections

## 📋 Test Scenarios

Ikuti urutan ini untuk testing lengkap:

### ✅ 1. Health Check

```bash
curl -X GET http://localhost:3000/api/health
```

Response:
```json
{
  "success": true,
  "message": "Server healthy",
  "data": {
    "uptime": 123.456,
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
```

---

### 🔐 2. Authentication Tests

#### Register New User

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nama_lengkap": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "nomor_hp": "081234567890",
    "alamat": "Jl. Contoh No. 123"
  }'
```

Save the response, you'll need `user_id` for next tests.

#### Login User

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

Response:
```json
{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "user": {...},
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

**Save the `accessToken` - you'll use it for protected routes**

#### Get Current User

```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Refresh Token

```bash
curl -X POST http://localhost:3000/api/auth/refresh-token \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "YOUR_REFRESH_TOKEN"
  }'
```

#### Logout

```bash
curl -X POST http://localhost:3000/api/auth/logout \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

### 👤 3. User Profile Tests

#### Get Profile

```bash
curl -X GET http://localhost:3000/api/users/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Update Profile

```bash
curl -X PUT http://localhost:3000/api/users/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "nama_lengkap": "John Updated",
    "nomor_hp": "082345678901"
  }'
```

#### Update Profile with Photo

```bash
curl -X PUT http://localhost:3000/api/users/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -F "nama_lengkap=John Updated" \
  -F "foto_profil=@/path/to/photo.jpg"
```

#### Get Addresses

```bash
curl -X GET http://localhost:3000/api/users/alamat \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Create Address

```bash
curl -X POST http://localhost:3000/api/users/alamat \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "label": "Rumah",
    "alamat_lengkap": "Jl. Merdeka No. 45, Jakarta",
    "kota": "Jakarta",
    "provinsi": "DKI Jakarta",
    "kode_pos": "12345",
    "is_default": 1
  }'
```

Save the `alamat_id` from response.

#### Update Address

```bash
curl -X PUT http://localhost:3000/api/users/alamat/ALAMAT_ID \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "label": "Kantor",
    "alamat_lengkap": "Jl. Sudirman No. 10",
    "is_default": 1
  }'
```

#### Set Default Address

```bash
curl -X PATCH http://localhost:3000/api/users/alamat/ALAMAT_ID/default \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Delete Address

```bash
curl -X DELETE http://localhost:3000/api/users/alamat/ALAMAT_ID \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

### 📦 4. Paket Tests

#### Get All Pakets

```bash
curl -X GET "http://localhost:3000/api/paket?page=1&limit=10&jenis_paket=harian"
```

#### Get Paket Detail

```bash
curl -X GET http://localhost:3000/api/paket/1
```

#### Create Paket (Admin Only)

Pertama, login sebagai admin:

```bash
curl -X POST http://localhost:3000/api/paket \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "nama_paket": "Paket Harian Super Premium",
    "jenis_paket": "harian",
    "harga": 65000,
    "deskripsi": "Paket super premium dengan menu eksklusif"
  }'
```

Save `paket_id` from response.

#### Update Paket (Admin)

```bash
curl -X PUT http://localhost:3000/api/paket/PAKET_ID \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "nama_paket": "Paket Harian Super Premium Updated",
    "harga": 70000
  }'
```

#### Delete Paket (Admin)

```bash
curl -X DELETE http://localhost:3000/api/paket/PAKET_ID \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

---

### 🏷️ 5. Kategori Tests

#### Get All Kategoris

```bash
curl -X GET http://localhost:3000/api/kategori
```

#### Create Kategori (Admin)

```bash
curl -X POST http://localhost:3000/api/kategori \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "nama_kategori": "Makanan Ringan"
  }'
```

Save `kategori_id` from response.

#### Update Kategori (Admin)

```bash
curl -X PUT http://localhost:3000/api/kategori/KATEGORI_ID \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "nama_kategori": "Makanan Ringan & Snack"
  }'
```

#### Delete Kategori (Admin)

```bash
curl -X DELETE http://localhost:3000/api/kategori/KATEGORI_ID \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

---

### 🍽️ 6. Menu Tests

#### Get All Menu

```bash
curl -X GET "http://localhost:3000/api/menu?page=1&limit=10&tanggal=2024-01-15&paket_id=1"
```

#### Create Menu (Admin)

```bash
curl -X POST http://localhost:3000/api/menu \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "paket_id": 1,
    "kategori_id": 1,
    "tanggal_menu": "2024-01-16",
    "nama_menu": "Soto Ayam",
    "deskripsi": "Soto ayam dengan kuah tradisional",
    "harga_menu": 12000,
    "stok": 50
  }'
```

Save `menu_id` from response.

#### Update Menu (Admin)

```bash
curl -X PUT http://localhost:3000/api/menu/MENU_ID \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "harga_menu": 13000,
    "stok": 40
  }'
```

---

### 📅 7. Langganan Tests

#### Create Langganan

```bash
curl -X POST http://localhost:3000/api/langganan \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "paket_id": 1,
    "alamat_id": 1,
    "durasi": "mingguan",
    "tanggal_mulai": "2024-01-15",
    "tanggal_selesai": "2024-01-22"
  }'
```

Save `langganan_id` from response.

#### Get User Langganan

```bash
curl -X GET "http://localhost:3000/api/langganan?page=1&limit=10&status=aktif" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### Pause Langganan

```bash
curl -X POST http://localhost:3000/api/langganan/LANGGANAN_ID/pause \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "tanggal_mulai_pause": "2024-01-18",
    "tanggal_akhir_pause": "2024-01-20"
  }'
```

#### Resume Langganan

```bash
curl -X POST http://localhost:3000/api/langganan/LANGGANAN_ID/resume \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### Renew Langganan

```bash
curl -X POST http://localhost:3000/api/langganan/LANGGANAN_ID/renew \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "durasi": "bulanan"
  }'
```

---

### 🛒 8. Pesanan Tests

#### Create Pesanan

```bash
curl -X POST http://localhost:3000/api/pesanan \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "alamat_pengiriman_id": 1,
    "catatan": "Tolong jangan terlalu pedas",
    "items": [
      {
        "menu_id": 1,
        "jumlah": 2
      },
      {
        "menu_id": 3,
        "jumlah": 1
      }
    ],
    "kode_voucher": "PROMO20"
  }'
```

Save `pesanan_id` from response.

#### Get User Pesanan

```bash
curl -X GET "http://localhost:3000/api/pesanan?page=1&limit=10&status=pending" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### Get Pesanan Detail

```bash
curl -X GET http://localhost:3000/api/pesanan/PESANAN_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### Cancel Pesanan

```bash
curl -X PATCH http://localhost:3000/api/pesanan/PESANAN_ID/cancel \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "alasan_pembatalan": "Tiba-tiba ada acara"
  }'
```

#### Get All Pesanan (Admin)

```bash
curl -X GET "http://localhost:3000/api/pesanan/admin/all?page=1&limit=10&status=pending" \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

#### Update Pesanan Status (Admin)

```bash
curl -X PATCH http://localhost:3000/api/pesanan/admin/PESANAN_ID/status \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status_pesanan": "dikonfirmasi"
  }'
```

---

### 💳 9. Pembayaran Tests

#### Create Pembayaran

```bash
curl -X POST http://localhost:3000/api/pembayaran/PESANAN_ID \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "metode_pembayaran=transfer_bank" \
  -F "jumlah=50000" \
  -F "bukti_pembayaran=@/path/to/payment_proof.jpg"
```

#### Get Pembayaran

```bash
curl -X GET http://localhost:3000/api/pembayaran/PESANAN_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### Verify Pembayaran (Admin)

```bash
curl -X PATCH http://localhost:3000/api/pembayaran/admin/PEMBAYARAN_ID/verifikasi \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "approved": true
  }'
```

#### Get All Pembayaran (Admin)

```bash
curl -X GET "http://localhost:3000/api/pembayaran/admin/all?page=1&limit=10&status=menunggu_verifikasi" \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

---

### 👨‍💼 10. Admin User Management

#### Get All Users (Admin)

```bash
curl -X GET "http://localhost:3000/api/admin/users?page=1&limit=10&search=john&role=pelanggan&status=aktif" \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

#### Get User Detail (Admin)

```bash
curl -X GET http://localhost:3000/api/admin/users/USER_ID \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

#### Create User (Admin)

```bash
curl -X POST http://localhost:3000/api/admin/users \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "nama_lengkap": "New User",
    "email": "newuser@example.com",
    "nomor_hp": "089876543210",
    "role": "pelanggan"
  }'
```

#### Update User (Admin)

```bash
curl -X PUT http://localhost:3000/api/admin/users/USER_ID \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "nama_lengkap": "Updated Name",
    "nomor_hp": "089876543211"
  }'
```

#### Delete User (Admin - Soft Delete)

```bash
curl -X DELETE http://localhost:3000/api/admin/users/USER_ID \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

#### Restore User (Admin)

```bash
curl -X PATCH http://localhost:3000/api/admin/users/USER_ID/restore \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

#### Reset User Password (Admin)

```bash
curl -X PATCH http://localhost:3000/api/admin/users/USER_ID/reset-password \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "new_password": "newpassword123"
  }'
```

---

## 📊 Performance Testing

### Load Testing dengan Apache Bench

```bash
# Install Apache Bench (ab)
# Ubuntu/Debian: sudo apt install apache2-utils
# macOS: brew install httpd

# Test dengan 100 requests, max 10 concurrent
ab -n 100 -c 10 http://localhost:3000/api/health

# Test dengan POST request
ab -n 50 -c 5 -p data.json http://localhost:3000/api/auth/login
```

### Load Testing dengan wrk

```bash
# Install wrk: https://github.com/wg/wrk

# Test selama 30 detik dengan 4 threads
wrk -t4 -c100 -d30s http://localhost:3000/api/health

# Test dengan POST
wrk -t4 -c100 -d30s -s script.lua http://localhost:3000/api/auth/login
```

---

## 🚨 Error Testing

### Test Invalid Token

```bash
curl -X GET http://localhost:3000/api/users/profile \
  -H "Authorization: Bearer invalid_token"
```

Expected: 401 Unauthorized

### Test Missing Required Field

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com"
    // Missing nama_lengkap, password, etc
  }'
```

Expected: 422 Unprocessable Entity

### Test Rate Limit

```bash
# Jalankan login endpoint 6 kali dalam 1 menit
for i in {1..6}; do
  curl -X POST http://localhost:3000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{
      "email": "wrong@example.com",
      "password": "wrong"
    }'
  sleep 1
done
```

Expected: 429 Too Many Requests pada attempt ke-6

---

## 💾 Postman Collection Template

Jika ingin membuat collection di Postman:

1. Create Environment Variable:
   - `baseUrl`: http://localhost:3000/api
   - `token`: (isi setelah login)
   - `userId`: (isi setelah register)

2. Create requests dengan {{baseUrl}}, {{token}}, {{userId}}

3. Use Scripts tab untuk auto-save token:
```javascript
if (pm.response.code === 200 || pm.response.code === 201) {
  var jsonData = pm.response.json();
  if (jsonData.data && jsonData.data.accessToken) {
    pm.environment.set("token", jsonData.data.accessToken);
  }
}
```

---

**Last Updated**: 2024
**Tested With**: Node.js 14+, MySQL 8.0+
