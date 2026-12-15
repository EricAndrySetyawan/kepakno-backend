console.log('Starting debug...');

try {
  require('dotenv').config();
  console.log('✓ Loaded dotenv');

  const express = require('express');
  console.log('✓ Loaded express');

  const cors = require('cors');
  console.log('✓ Loaded cors');

  const path = require('path');
  console.log('✓ Loaded path');

  const fs = require('fs');
  console.log('✓ Loaded fs');

  const swaggerUi = require('swagger-ui-express');
  console.log('✓ Loaded swagger-ui-express');

  const { logger, morganLogger } = require('./src/utils/logger');
  console.log('✓ Loaded logger');

  const swaggerSpec = require('./src/utils/swagger');
  console.log('✓ Loaded swagger');

  const { testConnection, initializeDatabase } = require('./src/config/db');
  console.log('✓ Loaded db config');

  const errorHandler = require('./src/middleware/errorHandler');
  console.log('✓ Loaded error handler');

  const { apiLimiter } = require('./src/middleware/rateLimitMiddleware');
  console.log('✓ Loaded rate limiter');

  console.log('All requires successful!');

} catch (error) {
  console.error('ERROR:', error.message);
  console.error('Stack:', error.stack);
  process.exit(1);
}
