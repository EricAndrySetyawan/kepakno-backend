const db = require('./src/config/db');

async function checkDatabase() {
  try {
    console.log('Checking menu_harian table...\n');
    
    const sql = `SELECT menu_id, nama_menu, foto_menu FROM menu_harian WHERE foto_menu IS NOT NULL LIMIT 5`;
    const result = await db.query(sql);
    
    console.log('Menu items with foto_menu:');
    console.table(result);
    
    if (result.length > 0) {
      console.log('\n📝 Sample foto_menu paths stored in DB:');
      result.forEach((menu, idx) => {
        console.log(`${idx + 1}. ${menu.foto_menu}`);
      });
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

checkDatabase();
