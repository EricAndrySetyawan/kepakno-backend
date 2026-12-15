const { logger } = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  // Log error dengan Winston
  logger.error(`Error: ${err.message}`, {
    stack: err.stack,
    method: req.method,
    path: req.path,
    ip: req.ip,
    code: err.code,
    statusCode: err.statusCode,
  });

  // Default error
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Terjadi kesalahan pada server';
  let errors = [];

  // Validation error from express-validator
  if (err.array && typeof err.array === 'function') {
    statusCode = 422;
    message = 'Validasi data gagal';
    errors = err.array().map((e) => ({
      field: e.param,
      message: e.msg,
    }));
    logger.warn(`Validation error on ${req.method} ${req.path}`);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Token tidak valid';
    logger.warn(`Invalid token attempt from ${req.ip}`);
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token sudah kadaluarsa';
    logger.warn(`Expired token used from ${req.ip}`);
  }

  // MySQL errors
  if (err.code && err.code.startsWith('ER_')) {
    statusCode = 400;
    if (err.code === 'ER_DUP_ENTRY') {
      message = 'Data sudah ada di database';
    } else if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      message = 'Data terkait tidak ditemukan';
    } else {
      message = 'Error pada database';
    }
    logger.error(`Database error (${err.code}): ${err.sqlMessage}`);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors.length > 0 && { errors }),
  });
};

module.exports = errorHandler;
