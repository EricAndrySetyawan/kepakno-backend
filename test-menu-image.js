const db = require('./src/config/db');
const path = require('path');
const fs = require('fs');

async function testMenuImageUpload() {
  try {
    console.log('🧪 Testing Menu Image Upload Feature...\n');

    // 1. Check database column exists
    console.log('1️⃣  Checking database column...');
    const schema = await db.query(`DESCRIBE menu_harian`);
    const fotoMenuColumn = schema.find(col => col.Field === 'foto_menu');
    if (fotoMenuColumn) {
      console.log(`   ✅ Column foto_menu exists: ${fotoMenuColumn.Type}`);
    } else {
      console.log(`   ❌ Column foto_menu NOT found!`);
    }

    // 2. Check upload directory exists
    console.log('\n2️⃣  Checking upload directory...');
    const uploadDir = path.join(__dirname, 'uploads/menu');
    if (fs.existsSync(uploadDir)) {
      console.log(`   ✅ Upload directory exists: ${uploadDir}`);
      const files = fs.readdirSync(uploadDir);
      console.log(`   📁 Files in directory: ${files.length}`);
      if (files.length > 0) {
        console.log(`   Sample files: ${files.slice(0, 3).join(', ')}`);
      }
    } else {
      console.log(`   ❌ Upload directory NOT found!`);
    }

    // 3. Check menu with foto_menu
    console.log('\n3️⃣  Checking menus with images in database...');
    const menusWithImage = await db.query(`
      SELECT menu_id, nama_menu, foto_menu 
      FROM menu_harian 
      WHERE foto_menu IS NOT NULL AND is_deleted = 0
      LIMIT 5
    `);
    
    if (menusWithImage.length > 0) {
      console.log(`   ✅ Found ${menusWithImage.length} menu(s) with images:`);
      menusWithImage.forEach(menu => {
        console.log(`      • ${menu.nama_menu}: ${menu.foto_menu}`);
      });
    } else {
      console.log(`   ⚠️  No menus with images found in database yet`);
    }

    // 4. Test getAllMenu response structure
    console.log('\n4️⃣  Testing MenuService.getAllMenu() response...');
    const MenuService = require('./src/services/menuService');
    const menuList = await MenuService.getAllMenu(1, 3);
    
    if (menuList.data.length > 0) {
      const firstMenu = menuList.data[0];
      console.log(`   First menu response:`, JSON.stringify(firstMenu, null, 2).substring(0, 300) + '...');
      
      if (firstMenu.hasOwnProperty('foto_menu')) {
        console.log(`   ✅ Response includes foto_menu field`);
      } else {
        console.log(`   ❌ Response missing foto_menu field!`);
      }
    }

    // 5. Test getMenuById response structure
    console.log('\n5️⃣  Testing MenuService.getMenuById() response...');
    if (menusWithImage.length > 0) {
      const menuId = menusWithImage[0].menu_id;
      const menu = await MenuService.getMenuById(menuId);
      
      if (menu.hasOwnProperty('foto_menu')) {
        console.log(`   ✅ getMenuById includes foto_menu: ${menu.foto_menu}`);
      } else {
        console.log(`   ❌ getMenuById missing foto_menu field!`);
      }
    }

    // 6. Test pesanan detail includes foto_menu
    console.log('\n6️⃣  Testing PesananService detail includes foto_menu...');
    const pesanan = await db.query(`
      SELECT pesanan_id FROM pesanan LIMIT 1
    `);
    
    if (pesanan.length > 0) {
      const PesananService = require('./src/services/pesananService');
      const pesananDetail = await PesananService.getPesananById(pesanan[0].pesanan_id);
      
      if (pesananDetail.details && pesananDetail.details.length > 0) {
        const firstDetail = pesananDetail.details[0];
        if (firstDetail.hasOwnProperty('foto_menu')) {
          console.log(`   ✅ Pesanan details include foto_menu`);
          console.log(`      Sample: ${firstDetail.nama_menu} - ${firstDetail.foto_menu}`);
        } else {
          console.log(`   ❌ Pesanan details missing foto_menu!`);
        }
      }
    }

    console.log('\n✅ Menu image upload feature test complete!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

testMenuImageUpload();
