const db = require('./src/config/db');

(async () => {
  try {
    const result = await db.query(
      'SELECT pesanan_id, user_id, status_pesanan, tanggal_pesanan FROM pesanan ORDER BY pesanan_id DESC LIMIT 5'
    );
    
    console.log('\n=== Recent Pesanan ===');
    console.log('Result type:', typeof result);
    console.log('Result:', result);
    
    const rows = Array.isArray(result[0]) ? result[0] : result;
    
    if (!rows || rows.length === 0) {
      console.log('No pesanan found');
    } else {
      rows.forEach(p => {
        console.log(`ID: ${p.pesanan_id}, User: ${p.user_id}, Status: ${p.status_pesanan}, Date: ${p.tanggal_pesanan}`);
      });
    }
    
    process.exit(0);
  } catch(e) {
    console.error('Error:', e.message);
    process.exit(1);
  }
})();
