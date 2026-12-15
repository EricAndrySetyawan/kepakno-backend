require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const fs = require('fs');
const swaggerUi = require('swagger-ui-express');

// Logger & Utils
const { logger, morganLogger } = require('./utils/logger');
const swaggerSpec = require('./utils/swagger');

// Database
const { testConnection, initializeDatabase } = require('./config/db');

// Middleware
const errorHandler = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimitMiddleware');

// Routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const adminUserRoutes = require('./routes/adminUserRoutes');
const paketRoutes = require('./routes/paketRoutes');
const menuRoutes = require('./routes/menuRoutes');
const kategoriRoutes = require('./routes/kategoriRoutes');
const langgananRoutes = require('./routes/langgananRoutes');
const pesananRoutes = require('./routes/pesananRoutes');
const pembayaranRoutes = require('./routes/pembayaranRoutes');

const app = express();
app.use(cors());
const PORT = process.env.PORT || 3000;

// Create logs directory if not exists
const logsDir = path.join(__dirname, '../logs');
const logDirs = ['error', 'combined', 'http', 'exceptions', 'rejections'];
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
  logDirs.forEach((dir) => {
    const dirPath = path.join(logsDir, dir);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath);
    }
  });
}

// Create uploads directory if not exists
const uploadsDir = path.join(__dirname, '../uploads');
const uploadDirs = ['banner', 'payment', 'profile', 'menu'];
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
  uploadDirs.forEach((dir) => {
    const dirPath = path.join(uploadsDir, dir);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath);
    }
  });
} else {
  uploadDirs.forEach((dir) => {
    const dirPath = path.join(uploadsDir, dir);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath);
    }
  });
}

// ==================== MIDDLEWARE ====================

// Security
app.use(helmet());

// CORS Configuration - restrict to allowed origins
const corsOptions = {
  origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : ['http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

// Logging with Winston
app.use((req, res, next) => {
  morganLogger.stream.write(`${req.method} ${req.path}`);
  next();
});

// Parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Rate limiting
app.use(apiLimiter);

// ==================== SWAGGER DOCUMENTATION ====================
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui { background-color: #fafafa; }',
  customCssUrl: 'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.1.3/swagger-ui.css',
}));

// ==================== HEALTH CHECK ====================
app.get('/api/health', (req, res) => {
  logger.info('Health check requested');
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
  });
});

// ==================== ROUTES ====================

// Auth routes
app.use('/api/auth', authRoutes);

// User routes
app.use('/api/users', userRoutes);

// Admin routes
app.use('/api/admin/users', adminUserRoutes);

// Paket routes
app.use('/api/paket', paketRoutes);

// Menu routes
app.use('/api/menu', menuRoutes);

// Kategori routes
app.use('/api/kategori', kategoriRoutes);

// Langganan routes
app.use('/api/langganan', langgananRoutes);

// Pesanan routes
app.use('/api/pesanan', pesananRoutes);

// Pembayaran routes
app.use('/api/pembayaran', pembayaranRoutes);
app.use((req, res) => {
  logger.warn(`404 - Endpoint not found: ${req.method} ${req.path}`);
  res.status(404).json({
    success: false,
    message: 'Endpoint tidak ditemukan',
  });
});

// ==================== ERROR HANDLER ====================
app.use(errorHandler);

// ==================== SERVER START ====================
const startServer = async () => {
  try {
    logger.info('Starting Catering UMKM API Server...');

    // Test database connection
    const isConnected = await testConnection();

    if (!isConnected) {
      logger.error('Failed to connect to database. Exiting...');
      process.exit(1);
    }

    logger.info('Database connection successful');

    // Initialize database tables
    try {
      await initializeDatabase();
      logger.info('Database initialization completed');
    } catch (error) {
      logger.warn('Database initialization warning: ' + error.message);
      // Continue anyway, tables might already exist
    }

    // Start server
    const server = app.listen(PORT, () => {
      logger.info(`
╔══════════════════════════════════════════════════════╗
║     Catering UMKM API Server Started Successfully   ║
╚══════════════════════════════════════════════════════╝

📝 Server Details:
   • Port: ${PORT}
   • Environment: ${process.env.NODE_ENV || 'development'}
   • API URL: ${process.env.API_URL || `http://localhost:${PORT}`}

📚 Documentation:
   • Health Check: http://localhost:${PORT}/api/health
   • API Docs: http://localhost:${PORT}/api/docs
   • API Base: http://localhost:${PORT}/api

🔐 Authentication:
   • Bearer Token required for protected routes
   • Token expires in: ${process.env.JWT_EXPIRE || '7d'}

📊 Logging:
   • Error logs: ./logs/error/
   • Combined logs: ./logs/combined/
   • HTTP logs: ./logs/http/

⏰ Started at: ${new Date().toLocaleString()}
      `);
    });

    // Handle server errors
    server.on('error', (error) => {
      logger.error('Server error: ' + error.message);
      process.exit(1);
    });

    // Graceful shutdown
    const gracefulShutdown = () => {
      logger.info('Graceful shutdown initiated...');
      server.close(() => {
        logger.info('Server closed');
        process.exit(0);
      });
    };

    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);

    // Unhandled rejection handler
    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled Rejection at: ' + promise + ' reason: ' + reason);
    });

  } catch (error) {
    logger.error('Failed to start server: ' + error.message);
    process.exit(1);
  }
};

// Start server
if (require.main === module) {
  startServer();
}

module.exports = app;
