const db = require('./src/config/db');

async function fixExistingPesanan() {
  try {
    console.log('🔧 Fixing existing pesanan...\n');

    // Get all pesanan with invalid/null tanggal_pesanan
    const pesananList = await db.query(`
      SELECT pesanan_id, user_id, updated_at 
      FROM pesanan 
      WHERE tanggal_pesanan IS NULL OR tanggal_pesanan = '0000-00-00'
    `);

    console.log(`Found ${pesananList.length} pesanan to fix\n`);

    if (pesananList.length > 0) {
      // Update tanggal_pesanan using updated_at as fallback
      const updateResult = await db.query(`
        UPDATE pesanan 
        SET tanggal_pesanan = CAST(COALESCE(updated_at, NOW()) AS DATE)
        WHERE tanggal_pesanan IS NULL OR tanggal_pesanan = '0000-00-00'
      `);

      console.log(`✅ Updated ${updateResult.affectedRows} pesanan with dates`);
    }

    // Verify update
    console.log('\n📊 VERIFICATION - Updated Pesanan:');
    const verification = await db.query(`
      SELECT pesanan_id, tanggal_pesanan, total_harga, status_pesanan
      FROM pesanan
      ORDER BY pesanan_id DESC
      LIMIT 5
    `);
    console.table(verification);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

fixExistingPesanan();
