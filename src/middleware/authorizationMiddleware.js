const { logger } = require('../utils/logger');

/**
 * Multi-role authorization middleware
 * Usage: authorize(['admin', 'user'])
 */
const authorize = (allowedRoles = []) => {
  return (req, res, next) => {
    try {
      // Check if user is authenticated
      if (!req.user) {
        logger.warn(`Unauthorized access attempt to ${req.path}`);
        return res.status(401).json({
          success: false,
          message: 'Token tidak valid atau expired',
        });
      }

      // Check if user role is allowed
      if (allowedRoles.length > 0 && !allowedRoles.includes(req.user.role)) {
        logger.warn(`Forbidden access - User ${req.user.user_id} (${req.user.role}) tried to access ${req.path}`);
        return res.status(403).json({
          success: false,
          message: `Akses ditolak. Role yang diizinkan: ${allowedRoles.join(', ')}`,
        });
      }

      logger.debug(`Authorization successful for user ${req.user.user_id} with role ${req.user.role}`);
      next();
    } catch (error) {
      logger.error(`Authorization error: ${error.message}`);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan pada server',
      });
    }
  };
};

/**
 * Check if user owns resource
 * Usage: authorize(['owner'], 'userId')
 */
const authorizeOwner = (resourceUserId) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        logger.warn(`Unauthorized owner access attempt to ${req.path}`);
        return res.status(401).json({
          success: false,
          message: 'Token tidak valid',
        });
      }

      // Admin can access anything
      if (req.user.role === 'admin') {
        return next();
      }

      // Owner can only access their own resource
      if (req.user.user_id !== resourceUserId) {
        logger.warn(`Forbidden owner access - User ${req.user.user_id} tried to access resource of user ${resourceUserId}`);
        return res.status(403).json({
          success: false,
          message: 'Anda tidak memiliki izin untuk mengakses resource ini',
        });
      }

      next();
    } catch (error) {
      logger.error(`Owner authorization error: ${error.message}`);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan pada server',
      });
    }
  };
};

module.exports = {
  authorize,
  authorizeOwner,
};
