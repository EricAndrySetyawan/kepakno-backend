const db = require('./src/config/db');

async function debugQueryFormat() {
  try {
    console.log('🔍 Debugging Query Return Format...\n');

    // Test regular query
    console.log('1️⃣  Regular db.query():');
    const result1 = await db.query('SELECT menu_id, nama_menu, harga_menu FROM menu_harian WHERE menu_id = 1');
    console.log('Type:', typeof result1);
    console.log('Is Array:', Array.isArray(result1));
    console.log('Result:', JSON.stringify(result1, null, 2));
    console.log('result1[0]:', result1[0]);
    console.log('result1[0].harga_menu:', result1[0]?.harga_menu);

    // Test with connection from pool
    console.log('\n2️⃣  connection.query() in transaction:');
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      
      const result2 = await connection.query('SELECT menu_id, nama_menu, harga_menu FROM menu_harian WHERE menu_id = 1');
      console.log('Type:', typeof result2);
      console.log('Is Array:', Array.isArray(result2));
      console.log('Result:', JSON.stringify(result2, null, 2));
      
      if (Array.isArray(result2) && result2.length > 0) {
        const menu = result2[0];
        console.log('\nmenu object:', menu);
        console.log('menu.harga_menu:', menu?.harga_menu);
        console.log('menu keys:', Object.keys(menu));
      }
      
      await connection.commit();
    } finally {
      connection.release();
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

debugQueryFormat();
