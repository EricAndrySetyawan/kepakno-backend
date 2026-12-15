const db = require('./src/config/db');

async function debugPesananDetail() {
  try {
    console.log('🔍 DEBUGGING PESANAN DETAIL ISSUE\n');

    // 1. Check database data
    console.log('1️⃣  Checking database pesanan...');
    const pesanan = await db.query(`
      SELECT 
        p.pesanan_id, p.user_id, p.total_harga, p.status_pesanan, p.tanggal_pesanan,
        u.nama_lengkap, u.email, u.nomor_hp, u.alamat
      FROM pesanan p
      LEFT JOIN users u ON p.user_id = u.user_id
      ORDER BY p.pesanan_id DESC
      LIMIT 3
    `);
    
    if (pesanan.length === 0) {
      console.log('   ❌ No pesanan found in database!');
    } else {
      console.log(`   ✅ Found ${pesanan.length} pesanan:`);
      pesanan.forEach(p => {
        console.log(`      ID: ${p.pesanan_id}, User: ${p.nama_lengkap || 'NULL'}, HP: ${p.nomor_hp || 'NULL'}, Total: ${p.total_harga}, Status: ${p.status_pesanan}`);
      });
    }

    // 2. Check detail pesanan
    if (pesanan.length > 0) {
      console.log(`\n2️⃣  Checking detail for pesanan_id ${pesanan[0].pesanan_id}...`);
      const details = await db.query(`
        SELECT 
          dp.detail_id, dp.pesanan_id, dp.menu_id, dp.jumlah, dp.subtotal,
          m.nama_menu, m.harga_menu, m.foto_menu
        FROM detail_pesanan dp
        LEFT JOIN menu_harian m ON dp.menu_id = m.menu_id
        WHERE dp.pesanan_id = ?
      `, [pesanan[0].pesanan_id]);

      if (details.length === 0) {
        console.log('   ❌ No detail_pesanan found!');
      } else {
        console.log(`   ✅ Found ${details.length} items:`);
        details.forEach(d => {
          console.log(`      Menu: ${d.nama_menu}, Qty: ${d.jumlah}, Subtotal: ${d.subtotal}`);
        });
      }
    }

    // 3. Check invoice
    if (pesanan.length > 0) {
      console.log(`\n3️⃣  Checking invoice for pesanan_id ${pesanan[0].pesanan_id}...`);
      const invoice = await db.query(`
        SELECT * FROM invoice WHERE pesanan_id = ?
      `, [pesanan[0].pesanan_id]);

      if (invoice.length === 0) {
        console.log('   ❌ No invoice found!');
      } else {
        console.log(`   ✅ Invoice: Total ${invoice[0].total_tagihan}, Status: ${invoice[0].status}`);
      }
    }

    // 4. Check database schema
    console.log('\n4️⃣  Checking table structures...');
    const pesananSchema = await db.query(`DESCRIBE pesanan`);
    const pesananFields = pesananSchema.map(col => col.Field);
    console.log('   Pesanan fields:', pesananFields.join(', '));

    const detailSchema = await db.query(`DESCRIBE detail_pesanan`);
    const detailFields = detailSchema.map(col => col.Field);
    console.log('   Detail Pesanan fields:', detailFields.join(', '));

    const usersSchema = await db.query(`DESCRIBE users`);
    const usersFields = usersSchema.map(col => col.Field);
    console.log('   Users fields:', usersFields.join(', '));

    // 5. Test endpoint response structure
    console.log('\n5️⃣  Testing PesananService.getPesananById()...');
    if (pesanan.length > 0) {
      const PesananService = require('./src/services/pesananService');
      const detail = await PesananService.getPesananById(pesanan[0].pesanan_id);
      console.log('   Response structure:');
      console.log('   ', JSON.stringify(detail, null, 2).substring(0, 400) + '...');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  }
}

debugPesananDetail();
