const rateLimit = require('express-rate-limit');

// Rate limiter untuk login
const loginLimiter = rateLimit({
  windowMs: parseInt(process.env.LOGIN_RATE_LIMIT_WINDOW || 1) * 60 * 1000, // 1 menit default
  max: parseInt(process.env.LOGIN_RATE_LIMIT_MAX || 5), // 5 attempts default
  message: {
    success: false,
    message: 'Terlalu banyak percobaan login. Coba lagi dalam beberapa menit',
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  keyGenerator: (req, res) => {
    return req.ip || req.connection.remoteAddress;
  },
});

// General rate limiter untuk API
const apiLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW || 15) * 60 * 1000, // 15 menit default
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || 100), // 100 requests default
  message: {
    success: false,
    message: 'Terlalu banyak request. Coba lagi nanti',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Strict rate limiter untuk sensitive endpoints
const strictLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 menit
  max: 10, // 10 requests per minute
  message: {
    success: false,
    message: 'Terlalu banyak request. Endpoint ini dibatasi',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = {
  loginLimiter,
  apiLimiter,
  strictLimiter,
};
