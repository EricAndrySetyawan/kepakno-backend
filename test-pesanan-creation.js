const axios = require('axios');

const API_URL = 'http://localhost:3001/api';

async function testCreatePesanan() {
  try {
    console.log('🧪 Testing Pesanan Creation...\n');

    // Get a valid token first (using hardcoded for testing)
    // Assuming user 16 already exists, we'll use direct DB approach for testing
    
    // For now, we'll just test the service directly
    const { PesananService } = require('./src/services');
    const db = require('./src/config/db');

    // Check available users
    console.log('📋 Available users:');
    const users = await db.query('SELECT user_id, nama_lengkap, email FROM users LIMIT 5');
    console.table(users);

    // Check available menus
    console.log('\n🍽️  Available menus:');
    const menus = await db.query('SELECT menu_id, nama_menu, harga_menu, stok FROM menu_harian WHERE is_deleted = 0 LIMIT 5');
    console.table(menus);

    // Test creating pesanan with the service directly
    if (menus.length > 0) {
      const userId = 16;
      const menuId = menus[0].menu_id;
      
      console.log(`\n\n📤 Creating pesanan for user ${userId} with menu ${menuId}...\n`);
      
      const pesananData = {
        langganan_id: null,
        items: [
          {
            menu_id: String(menuId),
            jumlah: '2'
          }
        ],
        catatan: 'Test pesanan'
      };

      try {
        const result = await require('./src/services/pesananService').createPesanan(userId, pesananData);
        console.log('\n✅ PESANAN CREATED SUCCESSFULLY:');
        console.log(JSON.stringify(result, null, 2));
      } catch (error) {
        console.error('\n❌ Error creating pesanan:', error.message);
      }
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

testCreatePesanan();
