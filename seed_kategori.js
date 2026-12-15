const mysql = require('mysql2/promise');
require('dotenv').config();

const seedKategori = async () => {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'catering_umkm',
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
  });

  try {
    const connection = await pool.getConnection();
    
    const sql = `
      INSERT INTO kategori_menu (kategori_id, nama_kategori) VALUES
      (1, 'Sarapan'),
      (2, 'Makan Siang'),
      (3, 'Makan Malam'),
      (4, 'Snack')
      ON DUPLICATE KEY UPDATE nama_kategori = VALUES(nama_kategori)
    `;
    
    const result = await connection.query(sql);
    console.log('✓ Kategori menu berhasil di-seed');
    console.log('Result:', result[0]);
    
    connection.release();
    pool.end();
    process.exit(0);
  } catch (error) {
    console.error('✗ Error seeding kategori:', error.message);
    process.exit(1);
  }
};

seedKategori();
