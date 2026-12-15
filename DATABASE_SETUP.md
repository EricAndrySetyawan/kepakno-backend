# Database Setup & Configuration Guide

Panduan lengkap untuk setup database dan initial configuration untuk Catering UMKM API.

## 🗄️ Database Setup

### 1. Create Database

```sql
-- Create database
CREATE DATABASE catering_umkm CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Use the database
USE catering_umkm;
```

### 2. Automatic Table Creation

Tables akan otomatis dibuat saat server pertama kali dijalankan melalui `initializeDatabase()` function di `src/config/db.js`.

Jika ingin membuat tabel secara manual, jalankan:

```bash
# Start server, tables akan auto-created
npm run dev
```

### 3. Verify Tables Created

Setelah server running, check di MySQL:

```sql
USE catering_umkm;
SHOW TABLES;
```

Seharusnya menampilkan ~30 tabel.

## 👨‍💼 Create Admin User

### Opsi 1: Melalui Direct Database Query

```sql
-- Generate password hash: bcryptjs of "admin123"
-- Password: admin123 → hash: $2a$10$YourHashedPasswordHere

INSERT INTO users (
  nama_lengkap, 
  email, 
  password, 
  nomor_hp, 
  role, 
  is_deleted
) VALUES (
  'Administrator',
  'admin@catering.com',
  '$2a$10$eImiTXuWVxfaHNYY0iHv2OPST9/PgBkqquzi.Hy1k19WdgQG0T9Fm', -- password: admin123
  '081234567890',
  'admin',
  0
);
```

### Opsi 2: Generate Hash dengan Node.js

```bash
node
> const bcrypt = require('bcryptjs');
> bcrypt.hash('admin123', 10).then(hash => console.log(hash));
# Copy hash yang di-output
```

Kemudian:

```sql
INSERT INTO users (nama_lengkap, email, password, nomor_hp, role, is_deleted)
VALUES ('Administrator', 'admin@catering.com', '<hash>', '081234567890', 'admin', 0);
```

### Opsi 3: Melalui REST API

1. Register user biasa
2. Ubah role ke admin via query:

```sql
UPDATE users SET role = 'admin' WHERE email = 'admin@catering.com';
```

## 📝 Initial Data Setup

### 1. Create Default Kategoris

```sql
INSERT INTO kategori_menu (nama_kategori) VALUES 
('Hidangan Utama'),
('Lauk Pauk'),
('Sayuran'),
('Minuman'),
('Dessert');
```

### 2. Create Sample Pakets

```sql
INSERT INTO paket_catering (nama_paket, jenis_paket, harga, deskripsi, is_deleted) VALUES 
('Paket Harian Reguler', 'harian', 35000, 'Paket harian dengan 3 menu pilihan', 0),
('Paket Harian Premium', 'harian', 50000, 'Paket harian premium dengan menu eksklusif', 0),
('Paket Mingguan', 'mingguan', 240000, 'Paket 1 minggu dengan variasi menu', 0),
('Paket Bulanan', 'bulanan', 900000, 'Paket 1 bulan dengan menu bervariasi setiap hari', 0);
```

### 3. Create Sample Menu

```sql
-- Untuk tanggal hari ini
INSERT INTO menu_harian (paket_id, kategori_id, tanggal_menu, nama_menu, deskripsi, harga_menu, stok, is_deleted) VALUES 
(1, 1, CURDATE(), 'Nasi Kuning', 'Nasi kuning dengan telur dadar', 15000, 30, 0),
(1, 2, CURDATE(), 'Ayam Goreng', 'Ayam goreng rempah tradisional', 20000, 25, 0),
(1, 3, CURDATE(), 'Tumis Sayuran', 'Tumis sayuran segar setiap hari', 10000, 40, 0),
(2, 1, CURDATE(), 'Nasi Bakar', 'Nasi bakar dengan isi seafood', 25000, 20, 0),
(2, 2, CURDATE(), 'Ikan Bakar', 'Ikan bakar bumbu kuning', 30000, 15, 0),
(2, 3, CURDATE(), 'Sambal Matah', 'Sambal matah dengan bahan segar', 5000, 50, 0);
```

### 4. Create Sample Vouchers

```sql
INSERT INTO voucher (kode_voucher, diskon_persen, tanggal_mulai, tanggal_selesai, status) VALUES 
('SELAMAT10', 10, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 30 DAY), 'aktif'),
('PROMO20', 20, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 7 DAY), 'aktif'),
('TAHUN2024', 15, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 60 DAY), 'aktif');
```

### 5. Setup Jadwal Operasional

```sql
INSERT INTO jadwal_operasional (hari, jam_buka, jam_tutup, status_operasional) VALUES 
('Senin', '07:00:00', '20:00:00', 'buka'),
('Selasa', '07:00:00', '20:00:00', 'buka'),
('Rabu', '07:00:00', '20:00:00', 'buka'),
('Kamis', '07:00:00', '20:00:00', 'buka'),
('Jumat', '07:00:00', '20:00:00', 'buka'),
('Sabtu', '08:00:00', '21:00:00', 'buka'),
('Minggu', '08:00:00', '20:00:00', 'libur');
```

## 🔄 Database Maintenance

### Backup Database

```bash
# Backup ke file SQL
mysqldump -u root -p catering_umkm > catering_umkm_backup.sql

# Backup dengan tanggal
mysqldump -u root -p catering_umkm > catering_umkm_$(date +%Y%m%d_%H%M%S).sql
```

### Restore Database

```bash
# Restore dari backup
mysql -u root -p catering_umkm < catering_umkm_backup.sql
```

### Reset Database (Wipe All Data)

⚠️ **HATI-HATI**: Command ini akan menghapus semua data!

```bash
# Option 1: Drop dan recreate database
mysql -u root -p -e "DROP DATABASE catering_umkm; CREATE DATABASE catering_umkm CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Kemudian restart server untuk auto-create tables
npm run dev
```

```sql
-- Option 2: Dari MySQL CLI
DROP DATABASE catering_umkm;
CREATE DATABASE catering_umkm CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Delete Soft-Deleted Data (Cleanup)

```sql
-- Lihat deleted users
SELECT * FROM users WHERE is_deleted = 1;

-- Hard delete jika perlu
DELETE FROM users WHERE is_deleted = 1 AND created_at < DATE_SUB(NOW(), INTERVAL 90 DAY);
```

## 📊 Database Queries Berguna

### User Statistics

```sql
SELECT 
  COUNT(*) as total_users,
  SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as admins,
  SUM(CASE WHEN role = 'pelanggan' THEN 1 ELSE 0 END) as customers,
  SUM(CASE WHEN is_deleted = 0 THEN 1 ELSE 0 END) as active_users
FROM users;
```

### Revenue Statistics

```sql
SELECT 
  DATE(p.tanggal_pesanan) as tanggal,
  COUNT(*) as total_pesanan,
  SUM(p.total_harga) as total_revenue,
  AVG(p.total_harga) as avg_value
FROM pesanan p
WHERE p.status_pesanan = 'selesai'
GROUP BY DATE(p.tanggal_pesanan)
ORDER BY tanggal DESC;
```

### Top Customers

```sql
SELECT 
  u.user_id,
  u.nama_lengkap,
  u.email,
  COUNT(p.pesanan_id) as order_count,
  SUM(p.total_harga) as total_spent
FROM users u
LEFT JOIN pesanan p ON u.user_id = p.user_id
GROUP BY u.user_id
ORDER BY total_spent DESC
LIMIT 10;
```

### Popular Menu

```sql
SELECT 
  m.menu_id,
  m.nama_menu,
  COUNT(dp.detail_id) as order_count,
  SUM(dp.jumlah) as total_ordered,
  AVG(m.harga_menu) as avg_price
FROM menu_harian m
LEFT JOIN detail_pesanan dp ON m.menu_id = dp.menu_id
GROUP BY m.menu_id
ORDER BY total_ordered DESC
LIMIT 10;
```

## 🔍 Database Optimization

### Create Indexes

```sql
-- Already created in schema, but verify:
-- Users
CREATE INDEX IF NOT EXISTS idx_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_is_deleted ON users(is_deleted);

-- Pesanan
CREATE INDEX IF NOT EXISTS idx_user_id ON pesanan(user_id);
CREATE INDEX IF NOT EXISTS idx_status_pesanan ON pesanan(status_pesanan);
CREATE INDEX IF NOT EXISTS idx_tanggal_pesanan ON pesanan(tanggal_pesanan);

-- Menu
CREATE INDEX IF NOT EXISTS idx_paket_id ON menu_harian(paket_id);
CREATE INDEX IF NOT EXISTS idx_tanggal_menu ON menu_harian(tanggal_menu);
CREATE INDEX IF NOT EXISTS idx_kategori_id ON menu_harian(kategori_id);
```

### Check Index Performance

```sql
-- Show all indexes
SHOW INDEX FROM users;
SHOW INDEX FROM pesanan;
SHOW INDEX FROM menu_harian;

-- Analyze table
ANALYZE TABLE users;
ANALYZE TABLE pesanan;
ANALYZE TABLE menu_harian;
```

## ⚙️ Connection Pool Configuration

Di `src/config/db.js`:

```javascript
const pool = mysql.createPool({
  waitForConnections: true,
  connectionLimit: 10,      // Max connections
  queueLimit: 0,           // No limit on queue
  enableKeepAlive: true,
  keepAliveInitialDelayMs: 0,
  connectionTimeoutMillis: 20000,
});
```

### Troubleshooting Connection Issues

```javascript
// Jika terlalu banyak connection errors, increase limit:
connectionLimit: 15,

// Jika timeout, increase timeout:
connectionTimeoutMillis: 30000,
```

## 📈 Performance Tips

1. **Pagination**: Selalu gunakan pagination untuk list endpoints
2. **Indexes**: Pastikan kolom yang sering di-query memiliki index
3. **Connection Pool**: Monitor connection usage
4. **Caching**: Implementasi Redis untuk frequent queries
5. **Batch Operations**: Gunakan transaction untuk multiple inserts/updates

---

**Last Updated**: 2024
**Database Version**: MySQL 10.4+ / MariaDB 10.4+
