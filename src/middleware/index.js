// Combined middleware index for easy imports
const authMiddleware = require('./authMiddleware');
const adminMiddleware = require('./adminMiddleware');
const uploadMiddleware = require('./uploadMiddleware');
const { loginLimiter, apiLimiter, strictLimiter } = require('./rateLimitMiddleware');
const logAdminAction = require('./logAdminAction');
const errorHandler = require('./errorHandler');

module.exports = {
  authMiddleware,
  adminMiddleware,
  uploadMiddleware,
  loginLimiter,
  apiLimiter,
  strictLimiter,
  logAdminAction,
  errorHandler,
};
