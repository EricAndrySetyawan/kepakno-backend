const db = require('./src/config/db');

async function diagnose() {
  try {
    console.log('🔍 Diagnosing Pesanan Issues...\n');

    // Check pesanan table schema
    console.log('📋 PESANAN TABLE SCHEMA:');
    const schemaResult = await db.query(`DESCRIBE pesanan`);
    schemaResult.forEach(col => {
      console.log(`  ${col.Field}: ${col.Type}${col.Default ? ` (DEFAULT: ${col.Default})` : ''}${col.Null === 'NO' ? ' NOT NULL' : ' NULL'}`);
    });

    // Check latest pesanan
    console.log('\n📊 LATEST PESANAN:');
    const pesananResult = await db.query(`
      SELECT 
        pesanan_id, user_id, tanggal_pesanan, total_harga, status_pesanan, updated_at
      FROM pesanan 
      ORDER BY pesanan_id DESC 
      LIMIT 3
    `);
    console.table(pesananResult);

    // Check latest menu harga
    console.log('\n🍽️  LATEST MENU PRICES:');
    const menuResult = await db.query(`
      SELECT 
        menu_id, nama_menu, harga_menu, stok
      FROM menu_harian 
      WHERE is_deleted = 0 
      ORDER BY menu_id DESC 
      LIMIT 5
    `);
    console.table(menuResult);

    // Check detail pesanan for latest pesanan
    if (pesananResult.length > 0) {
      const latestId = pesananResult[0].pesanan_id;
      console.log(`\n📝 DETAIL PESANAN (ID: ${latestId}):`);
      const detailResult = await db.query(`
        SELECT 
          dp.detail_id, dp.menu_id, dp.jumlah, dp.subtotal,
          m.nama_menu, m.harga_menu
        FROM detail_pesanan dp
        JOIN menu_harian m ON dp.menu_id = m.menu_id
        WHERE dp.pesanan_id = ?
      `, [latestId]);
      console.table(detailResult);
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

diagnose();
