const AuthService = require('../services/authService');
const { successResponse, errorResponse } = require('../helpers/tokenHelper');
const { getUserIp, getDeviceInfo } = require('../helpers/dateHelper');

class AuthController {
  // Register
  static async register(req, res, next) {
    try {
      const user = await AuthService.register(req.body);

      return successResponse(res, 'Registrasi berhasil', { user }, 201);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  // Login
  static async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const ipAddress = getUserIp(req);
      const deviceInfo = getDeviceInfo(req);

      const result = await AuthService.login(email, password, ipAddress, deviceInfo);

      return successResponse(res, 'Login berhasil', result, 200);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  // Logout
  static async logout(req, res, next) {
    try {
      const authHeader = req.headers.authorization;
      const token = authHeader.substring(7);

      await AuthService.logout(req.user.user_id, token);

      return successResponse(res, 'Logout berhasil');
    } catch (error) {
      next(error);
    }
  }

  // Refresh token
  static async refreshToken(req, res, next) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return errorResponse(res, 'Refresh token harus diisi', [], 400);
      }

      const tokens = await AuthService.refreshToken(refreshToken);

      return successResponse(res, 'Token berhasil diperbarui', tokens);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  // Get current user
  static async getCurrentUser(req, res, next) {
    try {
      const user = await AuthService.getCurrentUser(req.user.user_id);

      return successResponse(res, 'Berhasil mengambil data user', user);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }
}

module.exports = AuthController;
