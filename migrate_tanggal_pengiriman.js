/**
 * Migration: Isi tanggal_pengiriman untuk pesanan lama yang masih NULL
 * 
 * Logika: tanggal_pengiriman = tanggal_pesanan + 3 hari
 * 
 * Cara pakai:
 *   node migrate_tanggal_pengiriman.js
 * 
 * Jalankan dari folder: backend/
 */

const db = require('./src/config/db');

async function migrate() {
  console.log('=== Migrasi tanggal_pengiriman ===\n');

  try {
    // Cek berapa pesanan yang belum punya tanggal_pengiriman
    const countResult = await db.query(
      `SELECT COUNT(*) as total FROM pesanan WHERE tanggal_pengiriman IS NULL`
    );
    const total = countResult[0].total;
    console.log(`Pesanan dengan tanggal_pengiriman NULL: ${total}`);

    if (total === 0) {
      console.log('Tidak ada data yang perlu dimigrasikan.');
      process.exit(0);
    }

    // Update semua pesanan NULL: tanggal_pengiriman = tanggal_pesanan + 3 hari
    const updateResult = await db.query(
      `UPDATE pesanan 
       SET tanggal_pengiriman = DATE_ADD(DATE(tanggal_pesanan), INTERVAL 3 DAY)
       WHERE tanggal_pengiriman IS NULL`
    );

    const affected = updateResult.affectedRows ?? updateResult[0]?.affectedRows ?? 0;
    console.log(`\n✅ Berhasil update ${affected} pesanan.`);

    // Verifikasi hasil
    const verifyResult = await db.query(
      `SELECT pesanan_id, tanggal_pesanan, tanggal_pengiriman 
       FROM pesanan 
       ORDER BY pesanan_id DESC 
       LIMIT 5`
    );
    console.log('\nSample hasil (5 pesanan terbaru):');
    verifyResult.forEach(row => {
      console.log(
        `  ID: ${row.pesanan_id} | Dipesan: ${row.tanggal_pesanan} | Kirim: ${row.tanggal_pengiriman}`
      );
    });

    console.log('\nMigrasi selesai!');
    process.exit(0);
  } catch (error) {
    console.error('ERROR:', error.message);
    process.exit(1);
  }
}

migrate();
