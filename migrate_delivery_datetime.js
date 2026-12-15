const mysql = require('mysql2/promise');
require('dotenv').config();

const checkAndMigrate = async () => {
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
    console.log('✓ Connected to database');

    // Check if tanggal_pengiriman column exists
    const checkResult = await connection.query(
      `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
       WHERE TABLE_NAME = 'pesanan' AND TABLE_SCHEMA = DATABASE()`
    );

    const columns = checkResult[0].map(row => row.COLUMN_NAME);
    console.log('Current pesanan columns:', columns);

    const hasTanggalPengiriman = columns.includes('tanggal_pengiriman');
    const hasWaktuPengiriman = columns.includes('waktu_pengiriman');

    if (!hasTanggalPengiriman) {
      console.log('\n📝 Adding tanggal_pengiriman column...');
      await connection.query(
        `ALTER TABLE pesanan ADD COLUMN tanggal_pengiriman DATE NULL AFTER tanggal_pesanan`
      );
      console.log('✓ Added tanggal_pengiriman column');
    } else {
      console.log('✓ tanggal_pengiriman column already exists');
    }

    if (!hasWaktuPengiriman) {
      console.log('\n📝 Adding waktu_pengiriman column...');
      await connection.query(
        `ALTER TABLE pesanan ADD COLUMN waktu_pengiriman TIME NULL AFTER tanggal_pengiriman`
      );
      console.log('✓ Added waktu_pengiriman column');
    } else {
      console.log('✓ waktu_pengiriman column already exists');
    }

    // Create index for better performance
    try {
      await connection.query(
        `CREATE INDEX idx_tanggal_pengiriman ON pesanan (tanggal_pengiriman)`
      );
      console.log('✓ Created index on tanggal_pengiriman');
    } catch (err) {
      if (err.code === 'ER_DUP_KEYNAME') {
        console.log('✓ Index on tanggal_pengiriman already exists');
      } else {
        throw err;
      }
    }

    console.log('\n✅ Database migration completed successfully');
    connection.release();
    pool.end();
    process.exit(0);
  } catch (error) {
    console.error('✗ Migration error:', error.message);
    process.exit(1);
  }
};

checkAndMigrate();
