const jwt = require('jsonwebtoken');

// Generate access token
const generateAccessToken = (user) => {
  return jwt.sign(
    {
      user_id: user.user_id,
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET || 'secret-key',
    {
      expiresIn: process.env.JWT_EXPIRE || '7d',
    }
  );
};

// Generate refresh token
const generateRefreshToken = (user) => {
  return jwt.sign(
    {
      user_id: user.user_id,
      email: user.email,
    },
    process.env.JWT_REFRESH_SECRET || 'refresh-secret-key',
    {
      expiresIn: process.env.JWT_REFRESH_EXPIRE || '30d',
    }
  );
};

// Verify refresh token
const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET || 'refresh-secret-key');
  } catch (error) {
    return null;
  }
};

// Format success response
const successResponse = (res, message = 'Berhasil', data = null, statusCode = 200) => {
  const response = {
    success: true,
    message,
  };

  if (data) {
    if (data.pagination) {
      response.data = data.data;
      response.pagination = data.pagination;
    } else {
      response.data = data;
    }
  }

  return res.status(statusCode).json(response);
};

// Format error response
const errorResponse = (res, message = 'Terjadi kesalahan', errors = [], statusCode = 400) => {
  const response = {
    success: false,
    message,
  };

  if (errors.length > 0) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};

// Create pagination object
const createPagination = (page, limit, total) => {
  return {
    page: parseInt(page),
    limit: parseInt(limit),
    total: total,
    totalPages: Math.ceil(total / limit),
  };
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  successResponse,
  errorResponse,
  createPagination,
};
