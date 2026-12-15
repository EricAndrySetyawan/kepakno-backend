const db = require('./src/config/db');

async function fixPaths() {
  try {
    console.log('Fixing paths in database...\n');
    
    // Update all existing paths to use forward slashes
    const sql = `UPDATE menu_harian SET foto_menu = REPLACE(foto_menu, '\\\\', '/') WHERE foto_menu IS NOT NULL`;
    const result = await db.query(sql);
    
    console.log(`✅ Updated ${result.affectedRows} rows`);
    
    // Show updated paths
    const checkSql = `SELECT menu_id, nama_menu, foto_menu FROM menu_harian WHERE foto_menu IS NOT NULL LIMIT 3`;
    const updated = await db.query(checkSql);
    
    console.log('\n📝 Updated paths:');
    updated.forEach((menu) => {
      console.log(`  ${menu.nama_menu}: ${menu.foto_menu}`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

fixPaths();
