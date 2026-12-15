const mysql = require('mysql2/promise');
require('dotenv').config();

// Create connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'catering_umkm',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: process.env.DB_POOL_LIMIT || 10,
  queueLimit: 0,
  enableKeepAlive: true,
});

// Test connection
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✓ Database connected successfully');
    connection.release();
    return true;
  } catch (error) {
    console.error('✗ Database connection failed:', error.message);
    return false;
  }
};

// Execute query (untuk single query)
const query = async (sql, values = []) => {
  try {
    const [results] = await pool.execute(sql, values);
    return results;
  } catch (error) {
    console.error('Query error:', error);
    throw error;
  }
};

// Execute dengan connection (untuk transaction)
const getConnection = async () => {
  return await pool.getConnection();
};

// Initialize database tables
const initializeDatabase = async () => {
  try {
    const connection = await pool.getConnection();

    // Split SQL statements and execute them one by one
    const statements = [
      // Users table
      `CREATE TABLE IF NOT EXISTS users (
        user_id INT PRIMARY KEY AUTO_INCREMENT,
        nama_lengkap VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        nomor_hp VARCHAR(15),
        alamat TEXT,
        foto_profil VARCHAR(255),
        role ENUM('admin', 'pelanggan') DEFAULT 'pelanggan',
        is_deleted TINYINT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_email (email),
        INDEX idx_role (role),
        INDEX idx_is_deleted (is_deleted)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      // User Sessions table
      `CREATE TABLE IF NOT EXISTS user_sessions (
        session_id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        token LONGTEXT NOT NULL,
        refresh_token LONGTEXT NOT NULL,
        device_info VARCHAR(255),
        ip_address VARCHAR(45),
        login_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        expired_at TIMESTAMP,
        logout_at TIMESTAMP NULL,
        status ENUM('aktif', 'logout', 'expired', 'revoked') DEFAULT 'aktif',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
        INDEX idx_user_id (user_id),
        INDEX idx_status (status)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      // Alamat Tambahan table
      `CREATE TABLE IF NOT EXISTS alamat_tambahan (
        alamat_id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        label_alamat VARCHAR(100),
        alamat TEXT NOT NULL,
        catatan TEXT,
        is_default TINYINT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
        INDEX idx_user_id (user_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      // Kategori table
      `CREATE TABLE IF NOT EXISTS kategori (
        kategori_id INT PRIMARY KEY AUTO_INCREMENT,
        nama_kategori VARCHAR(100) NOT NULL UNIQUE,
        deskripsi TEXT,
        is_aktif TINYINT DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_nama_kategori (nama_kategori)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      // Paket Catering table
      `CREATE TABLE IF NOT EXISTS paket_catering (
        paket_id INT PRIMARY KEY AUTO_INCREMENT,
        nama_paket VARCHAR(100) NOT NULL,
        deskripsi TEXT,
        harga DECIMAL(12, 2) NOT NULL,
        min_porsi INT,
        is_aktif TINYINT DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_nama_paket (nama_paket)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      // Menu Harian table
      `CREATE TABLE IF NOT EXISTS menu_harian (
        menu_id INT PRIMARY KEY AUTO_INCREMENT,
        kategori_id INT NOT NULL,
        nama_menu VARCHAR(100) NOT NULL,
        deskripsi TEXT,
        harga_per_porsi DECIMAL(12, 2) NOT NULL,
        tanggal_menu DATE NOT NULL,
        is_tersedia TINYINT DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (kategori_id) REFERENCES kategori(kategori_id) ON DELETE CASCADE,
        INDEX idx_kategori_id (kategori_id),
        INDEX idx_tanggal_menu (tanggal_menu)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      // Pesanan table
      `CREATE TABLE IF NOT EXISTS pesanan (
        pesanan_id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        tanggal_pesan DATE NOT NULL,
        tanggal_event DATE NOT NULL,
        jumlah_porsi INT NOT NULL,
        catatan TEXT,
        status_pesanan ENUM('pending', 'dikonfirmasi', 'siap', 'selesai', 'dibatalkan') DEFAULT 'pending',
        total_harga DECIMAL(12, 2),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
        INDEX idx_user_id (user_id),
        INDEX idx_status_pesanan (status_pesanan)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      // Pembayaran table
      `CREATE TABLE IF NOT EXISTS pembayaran (
        pembayaran_id INT PRIMARY KEY AUTO_INCREMENT,
        pesanan_id INT NOT NULL,
        metode_pembayaran ENUM('transfer', 'cash', 'e-wallet') DEFAULT 'transfer',
        tanggal_pembayaran TIMESTAMP,
        jumlah DECIMAL(12, 2) NOT NULL,
        bukti_pembayaran VARCHAR(255),
        status_pembayaran ENUM('belum_bayar', 'menunggu_verifikasi', 'lunas', 'gagal') DEFAULT 'belum_bayar',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (pesanan_id) REFERENCES pesanan(pesanan_id) ON DELETE CASCADE,
        INDEX idx_pesanan_id (pesanan_id),
        INDEX idx_status_pembayaran (status_pembayaran)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      // Langganan table
      `CREATE TABLE IF NOT EXISTS langganan (
        langganan_id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        paket_id INT NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        jumlah_porsi INT NOT NULL,
        status_langganan ENUM('aktif', 'nonaktif', 'expired') DEFAULT 'aktif',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
        FOREIGN KEY (paket_id) REFERENCES paket_catering(paket_id) ON DELETE CASCADE,
        INDEX idx_user_id (user_id),
        INDEX idx_status_langganan (status_langganan)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      // Admin Logs table
      `CREATE TABLE IF NOT EXISTS admin_logs (
        log_id INT PRIMARY KEY AUTO_INCREMENT,
        admin_id INT NOT NULL,
        aktivitas VARCHAR(255) NOT NULL,
        detail TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (admin_id) REFERENCES users(user_id) ON DELETE CASCADE,
        INDEX idx_admin_id (admin_id),
        INDEX idx_created_at (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      // Security Logs table
      `CREATE TABLE IF NOT EXISTS security_logs (
        security_log_id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT,
        aktivitas VARCHAR(255) NOT NULL,
        ip_address VARCHAR(45),
        device_info VARCHAR(255),
        status ENUM('sukses', 'gagal', 'mencurigakan') DEFAULT 'sukses',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
        INDEX idx_user_id (user_id),
        INDEX idx_status (status)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

      // Analytics Event table
      `CREATE TABLE IF NOT EXISTS analytics_event (
        event_id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT,
        event_type VARCHAR(100) NOT NULL,
        event_data LONGTEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
        INDEX idx_event_type (event_type),
        INDEX idx_created_at (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
    ];

    console.log('Initializing database tables...');
    
    // Execute each statement one by one
    for (const statement of statements) {
      try {
        await connection.query(statement);
      } catch (err) {
        // Ignore if table already exists
        if (err.code !== 'ER_TABLE_EXISTS_ERROR') {
          throw err;
        }
      }
    }
    
    connection.release();
    console.log('✓ All tables created successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

module.exports = {
  pool,
  query,
  getConnection,
  testConnection,
  initializeDatabase,
};
