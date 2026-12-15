# Troubleshooting & FAQ

Solusi untuk masalah yang sering dihadapi saat menggunakan REST API Catering UMKM.

## ❓ FAQ - Frequently Asked Questions

### Instalasi & Setup

**Q: Port 3000 sudah digunakan, bagaimana?**

A: Ubah PORT di `.env`:
```env
PORT=3001
```

Atau via command line:
```bash
PORT=3001 npm run dev
```

---

**Q: Bagaimana cara reset database?**

A: 

```bash
# Option 1: Wipe dan auto-recreate (recommended)
mysql -u root -p -e "DROP DATABASE catering_umkm; CREATE DATABASE catering_umkm CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Restart server
npm run dev
# Tables akan auto-created

# Option 2: Backup first then wipe
mysqldump -u root -p catering_umkm > backup.sql
# Drop database command above
```

---

**Q: Bagaimana membuat admin user?**

A: Setelah register user biasa, update via database:

```sql
UPDATE users SET role = 'admin' WHERE email = 'admin@catering.com';
```

Atau langsung insert:

```sql
INSERT INTO users (nama_lengkap, email, password, nomor_hp, role) VALUES 
('Admin', 'admin@catering.com', '$2a$10$<hash>', '081234567890', 'admin');
```

Generate hash dengan:
```bash
node -e "require('bcryptjs').hash('password123', 10).then(h => console.log(h))"
```

---

### Error Messages

**Q: "Error: connect ECONNREFUSED 127.0.0.1:3306"**

A: Database tidak berjalan. Pastikan:

```bash
# Linux
sudo systemctl status mysql

# Windows
# MySQL service di Task Manager

# atau start MySQL di XAMPP
# File > Start Apache & MySQL
```

---

**Q: "Error: Access denied for user 'root'@'localhost'"**

A: Password database salah. Update `.env`:

```env
DB_USER=root
DB_PASSWORD=your_actual_password
```

Atau reset password MySQL:

```sql
-- Login sebagai root tanpa password
mysql -u root

-- Set password
ALTER USER 'root'@'localhost' IDENTIFIED BY 'new_password';
FLUSH PRIVILEGES;

-- Update .env
DB_PASSWORD=new_password
```

---

**Q: "JWT expired" atau token tidak valid**

A: Token memiliki expiry time. Gunakan refresh token:

```bash
curl -X POST http://localhost:3000/api/auth/refresh-token \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "YOUR_REFRESH_TOKEN"
  }'
```

---

**Q: "401 Unauthorized" pada endpoint yang memerlukan auth**

A: Pastikan token ada di header:

```bash
# Salah
curl -X GET http://localhost:3000/api/users/profile

# Benar
curl -X GET http://localhost:3000/api/users/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

**Q: "403 Forbidden" ketika akses endpoint admin**

A: User bukan admin. Check role:

```bash
# Login sebagai admin
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@catering.com",
    "password": "password"
  }'

# Gunakan token admin untuk endpoint admin
```

---

**Q: "422 Unprocessable Entity" pada create/update**

A: Ada field yang tidak valid. Check:
- Tipe data (string, number, date)
- Field required
- Format email
- Panjang password (min 6 karakter)

```bash
# Contoh request yang salah
curl -X POST http://localhost:3000/api/auth/register \
  -d '{
    "email": "invalid_email",  # Format email salah
    "password": "short",       # Terlalu pendek
    "nomor_hp": 12345          # Harus string
  }'
```

---

**Q: "429 Too Many Requests"**

A: Rate limit tercapai. Tunggu beberapa menit:

```
- Login: max 5 attempts per 1 minute
- General API: max 100 requests per 15 minutes
- Admin/sensitive: max 10 requests per 1 minute
```

---

## 🐛 Common Issues & Solutions

### Issue 1: File Upload Tidak Bekerja

**Symptoms**: Upload foto gagal, response "Multer error"

**Solutions**:

1. Check folder permissions:
```bash
ls -la uploads/
# Seharusnya writable (drwxrwxr-x)
chmod -R 755 uploads/
```

2. Check file size (max 5MB):
```bash
# File terlalu besar
# Gunakan file < 5MB
```

3. Check file type (hanya JPEG/PNG/WebP/GIF):
```bash
# Salah format
# Gunakan .jpg, .png, .gif, atau .webp
```

4. Check upload path di request:
```bash
# Benar
curl -X PUT http://localhost:3000/api/users/profile \
  -H "Authorization: Bearer TOKEN" \
  -F "foto_profil=@/path/to/photo.jpg"

# Salah
curl ... -F "file=@photo.jpg"  # Field name salah
```

---

### Issue 2: Database Query Error

**Symptoms**: "Error: ER_NO_REFERENCED_ROW_2146"

**Solution**: Foreign key constraint. Pastikan:

```sql
-- Jika create pesanan gagal
-- Check apakah paket_id ada
SELECT * FROM paket_catering WHERE paket_id = 1;

-- Check apakah user_id ada
SELECT * FROM users WHERE user_id = 1;

-- Check constraint
SHOW CREATE TABLE pesanan;
```

---

### Issue 3: Voucher/Diskon Tidak Diterapkan

**Symptoms**: Pesanan dibuat tapi diskon tidak aktif

**Solution**:

1. Check voucher valid:
```sql
SELECT * FROM voucher WHERE kode_voucher = 'PROMO20';

-- Pastikan:
-- - tanggal_mulai <= hari ini
-- - tanggal_selesai >= hari ini
-- - status = 'aktif'
```

2. Check request menggunakan kode yang tepat:
```bash
curl -X POST http://localhost:3000/api/pesanan \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "items": [...],
    "kode_voucher": "PROMO20"  # Tepat sesuai database
  }'
```

---

### Issue 4: Status Pesanan Tidak Berubah

**Symptoms**: Update status pesanan tidak effect

**Solution**:

1. Check privileges - hanya admin:
```bash
# Harus admin token
curl -X PATCH http://localhost:3000/api/pesanan/admin/PESANAN_ID/status \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status_pesanan": "dikonfirmasi"
  }'
```

2. Check status transition valid:
```
Valid transitions:
pending → dikonfirmasi → diproses → siap_dikirim → dalam_pengiriman → diterima
pending → dibatalkan
```

---

### Issue 5: Soft Delete Data Muncul di List

**Symptoms**: Deleted items masih muncul

**Solution**: Check query menggunakan `is_deleted = 0`:

```sql
-- Service harus filter
SELECT * FROM menu_harian WHERE is_deleted = 0;

-- Jika tidak filter, update service
```

---

## 🔧 Debugging Tips

### 1. Enable Detailed Logging

```javascript
// Di app.js
if (process.env.DEBUG === 'true') {
  app.use(require('morgan')('detailed'));
}
```

Jalankan dengan:
```bash
DEBUG=true npm run dev
```

### 2. Check Database Logs

```sql
-- View security logs
SELECT * FROM security_logs ORDER BY created_at DESC LIMIT 10;

-- View admin actions
SELECT * FROM admin_logs ORDER BY created_at DESC LIMIT 10;

-- View query performance
SHOW PROCESSLIST;
```

### 3. Use Node Inspector

```bash
# Run dengan debugging
node --inspect src/app.js

# Buka di Chrome
# chrome://inspect
```

### 4. Test Endpoint Manually

```bash
# Simple health check
curl http://localhost:3000/api/health

# Test auth
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@catering.com",
    "password": "admin123"
  }' | jq .
```

---

## 📊 Performance Issues

### Issue: API Response Slow

**Check**:

1. Database query performance:
```sql
-- Enable slow query log
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 1;

-- Check slow queries
SELECT query_time, sql_text FROM mysql.slow_log;
```

2. Check indexes:
```sql
-- View indexes on table
SHOW INDEX FROM pesanan;

-- Add missing index
CREATE INDEX idx_user_id ON pesanan(user_id);
```

3. Check connection pool:
```javascript
// Di config/db.js
const pool = mysql.createPool({
  connectionLimit: 10,  // Increase if too many "connection limit reached"
  queueLimit: 0,
});
```

---

### Issue: High Memory Usage

**Check**:

1. Check for memory leaks:
```bash
node --expose-gc src/app.js
# Then monitor memory growth

# Or use clinic
npm install -g clinic
clinic doctor -- node src/app.js
```

2. Check file descriptors:
```bash
# Linux
ulimit -n  # Should be high (65536)
```

---

## 🔄 Migration & Upgrade

### Q: Bagaimana upgrade ke versi baru?

A:

```bash
# 1. Backup database
mysqldump -u root -p catering_umkm > backup.sql

# 2. Pull latest code
git pull origin main

# 3. Install new dependencies
npm install

# 4. Run migrations (jika ada)
npm run migrate

# 5. Restart server
npm run dev
```

---

### Q: Bagaimana menambah field baru di table?

A: Langsung via ALTER TABLE atau update schema di `config/db.js`:

```javascript
// Di config/db.js, dalam initializeDatabase()
await db.query(`
  ALTER TABLE users ADD COLUMN new_field VARCHAR(255);
`);
```

Restart server.

---

## 🆘 Getting Help

### Check These First

1. **Console Errors**: Lihat terminal output saat running
```bash
npm run dev  # Check console untuk error stack
```

2. **Database Logs**:
```bash
# Linux
tail -f /var/log/mysql/error.log

# Windows (XAMPP)
# XAMPP\mysql\data\error.log
```

3. **Application Logs**:
```bash
# PM2 logs
pm2 logs catering-api

# Morgan logs
# Di file jika dikonfigurasi
```

---

### Still Having Issues?

1. Check setiap error message di bagian `Error Messages` di atas
2. Check `Common Issues & Solutions`
3. Verify `.env` configuration
4. Test dengan curl command yang disediakan
5. Review kode di `src/services/` untuk business logic
6. Check database schema di `src/config/db.js`

---

## 🎯 Validation Reference

### Email Format
```regex
^[^\s@]+@[^\s@]+\.[^\s@]+$
```

### Password
- Minimum 6 karakter
- Harus berisi huruf dan angka

### Nomor HP
- Mulai dengan 0 atau +62
- 10-13 angka

### Status Pesanan
```
pending → dikonfirmasi → diproses → siap_dikirim → dalam_pengiriman → diterima
pending → dibatalkan
```

### Status Pembayaran
```
menunggu_verifikasi → lunas (success)
menunggu_verifikasi → ditolak (failed)
```

### Status Langganan
```
pending → aktif → selesai
aktif → paused → aktif
aktif → dibatalkan
```

---

## 📱 Mobile Integration

### Q: Bagaimana integrate dengan mobile app?

A: Gunakan sama API:

```javascript
// Mobile app (React Native / Flutter)
const API_URL = 'http://192.168.1.100:3000/api';  // Local network IP

// Set header
const headers = {
  'Authorization': `Bearer ${accessToken}`,
  'Content-Type': 'application/json',
};

// Request
fetch(`${API_URL}/users/profile`, {
  method: 'GET',
  headers: headers,
})
.then(r => r.json())
.then(data => {
  if (data.success) {
    // Handle success
  } else {
    // Handle error
  }
});
```

---

## 🚀 Optimization Tips

### 1. Frontend Should Cache Data

```javascript
// Cache user profile
const cacheKey = `user_profile_${userId}`;
const cached = localStorage.getItem(cacheKey);

if (cached && Date.now() - JSON.parse(cached).timestamp < 300000) {
  // Use cache (5 minutes)
} else {
  // Fetch fresh
  fetch(`${API_URL}/users/profile`, {...})
    .then(r => r.json())
    .then(data => {
      localStorage.setItem(cacheKey, JSON.stringify({
        data: data.data,
        timestamp: Date.now()
      }));
    });
}
```

### 2. Pagination Always

```javascript
// Always use pagination
fetch(`${API_URL}/pesanan?page=1&limit=10`)
// Not
fetch(`${API_URL}/pesanan`)  // Will only return 10 by default
```

### 3. Batch Requests

```javascript
// Avoid: 10 sequential requests
for (let i = 0; i < 10; i++) {
  await fetch(`${API_URL}/menu/${i}`);
}

// Better: Use Promise.all
const menuIds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const requests = menuIds.map(id => 
  fetch(`${API_URL}/menu/${id}`).then(r => r.json())
);
const results = await Promise.all(requests);
```

---

**Last Updated**: 2024
**Version**: 1.0.0
**Status**: Comprehensive Coverage
