console.log('Starting debug part 2...');

try {
  require('dotenv').config();

  const authRoutes = require('./src/routes/authRoutes');
  console.log('✓ Loaded authRoutes');

  const userRoutes = require('./src/routes/userRoutes');
  console.log('✓ Loaded userRoutes');

  const adminUserRoutes = require('./src/routes/adminUserRoutes');
  console.log('✓ Loaded adminUserRoutes');

  const paketRoutes = require('./src/routes/paketRoutes');
  console.log('✓ Loaded paketRoutes');

  const menuRoutes = require('./src/routes/menuRoutes');
  console.log('✓ Loaded menuRoutes');

  const kategoriRoutes = require('./src/routes/kategoriRoutes');
  console.log('✓ Loaded kategoriRoutes');

  const langgananRoutes = require('./src/routes/langgananRoutes');
  console.log('✓ Loaded langgananRoutes');

  const pesananRoutes = require('./src/routes/pesananRoutes');
  console.log('✓ Loaded pesananRoutes');

  const pembayaranRoutes = require('./src/routes/pembayaranRoutes');
  console.log('✓ Loaded pembayaranRoutes');

  console.log('All routes loaded successfully!');

} catch (error) {
  console.error('ERROR:', error.message);
  console.error('Stack:', error.stack);
  process.exit(1);
}
