// Simple test to see what error the app throws
require('dotenv').config();

console.log('=== Testing App Startup ===');
console.log('Loading app module...');

try {
  const app = require('./src/app');
  console.log('✓ App module loaded successfully');
  console.log('App listening on port:', process.env.PORT || 3000);
} catch (error) {
  console.error('✗ Error loading app module:');
  console.error(error);
  process.exit(1);
}

// Keep process alive for 5 seconds to test if server is working
setTimeout(() => {
  console.log('✓ Server running without errors for 5 seconds');
  process.exit(0);
}, 5000);
