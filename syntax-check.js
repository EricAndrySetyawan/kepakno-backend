// Quick syntax check
try {
  console.log('Checking menuRoutes...');
  const menuRoutes = require('./src/routes/menuRoutes');
  console.log('✅ menuRoutes loaded successfully');
  
  console.log('Checking paketMenuKategoriController...');
  const { MenuController } = require('./src/controllers/paketMenuKategoriController');
  console.log('✅ MenuController loaded successfully');
  
  console.log('\n✅ All syntax checks passed!');
  process.exit(0);
} catch (error) {
  console.error('❌ Error found:');
  console.error(error.message);
  console.error(error.stack);
  process.exit(1);
}
