const db = require('./src/config/db');
const fs = require('fs');
const path = require('path');

async function runMigration() {
  try {
    console.log('Starting migration: Adding foto_menu column...');
    
    const migrationFile = path.join(__dirname, 'migrations/003_add_foto_menu_column.sql');
    const sql = fs.readFileSync(migrationFile, 'utf8');
    
    await db.query(sql);
    
    console.log('✅ Migration completed successfully!');
    console.log('✅ Column foto_menu has been added to menu_harian table');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
}

runMigration();
