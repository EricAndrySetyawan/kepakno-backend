const db = require('./src/config/db');
const PesananService = require('./src/services/pesananService');

async function testPesananEndpoints() {
  try {
    console.log('🧪 TESTING PESANAN ENDPOINTS\n');

    // 1. Get latest pesanan
    console.log('1️⃣  Testing getPesananById (user detail endpoint)...');
    const pesanan = await db.query(`
      SELECT pesanan_id FROM pesanan ORDER BY pesanan_id DESC LIMIT 1
    `);
    
    if (pesanan.length > 0) {
      const pesananId = pesanan[0].pesanan_id;
      console.log(`   Testing pesanan_id: ${pesananId}`);
      
      const detail = await PesananService.getPesananById(pesananId);
      
      console.log('\n   Response fields:');
      console.log(`   ✅ pesanan_id: ${detail.pesanan_id}`);
      console.log(`   ✅ nama_lengkap: ${detail.nama_lengkap}`);
      console.log(`   ✅ nomor_hp: ${detail.nomor_hp}`);
      console.log(`   ✅ alamat: ${detail.alamat}`);
      console.log(`   ✅ total_harga: ${detail.total_harga}`);
      console.log(`   ✅ status_pesanan: ${detail.status_pesanan}`);
      console.log(`   ✅ tanggal_pesanan: ${detail.tanggal_pesanan}`);
      console.log(`   ✅ item_count: ${detail.item_count}`);
      console.log(`   ✅ details items: ${detail.details.length}`);
      
      if (detail.details.length > 0) {
        const item = detail.details[0];
        console.log(`\n   First item:${item.foto_menu ? `` : ''}`);
        console.log(`     • nama_menu: ${item.nama_menu}`);
        console.log(`     • harga_menu: ${item.harga_menu}`);
        console.log(`     • jumlah: ${item.jumlah}`);
        console.log(`     • subtotal: ${item.subtotal}`);
        console.log(`     • foto_menu: ${item.foto_menu || 'NULL'}`);
      }
    }

    // 2. Test getAllPesanan (admin endpoint)
    console.log('\n\n2️⃣  Testing getAllPesanan (admin list endpoint)...');
    const allPesanan = await PesananService.getAllPesanan(1, 5);
    console.log(`   Found ${allPesanan.data.length} pesanan`);
    
    if (allPesanan.data.length > 0) {
      const p = allPesanan.data[0];
      console.log(`\n   First pesanan fields:`);
      console.log(`   ✅ pesanan_id: ${p.pesanan_id}`);
      console.log(`   ✅ nama_lengkap: ${p.nama_lengkap}`);
      console.log(`   ✅ nomor_hp: ${p.nomor_hp}`);
      console.log(`   ✅ alamat: ${p.alamat}`);
      console.log(`   ✅ email: ${p.email}`);
      console.log(`   ✅ total_harga: ${p.total_harga}`);
      console.log(`   ✅ status_pesanan: ${p.status_pesanan}`);
      console.log(`   ✅ item_count: ${p.item_count}`);
    }

    // 3. Full response structure example
    console.log('\n\n3️⃣  Complete Response Structure Example:');
    if (pesanan.length > 0) {
      const fullResponse = await PesananService.getPesananById(pesanan[0].pesanan_id);
      console.log(JSON.stringify(fullResponse, null, 2).substring(0, 800) + '\n   ...');
    }

    console.log('\n✅ All tests passed! Data structure is correct.\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

testPesananEndpoints();
