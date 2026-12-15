const AdminUserService = require('../services/adminUserService');
const { successResponse, errorResponse } = require('../helpers/tokenHelper');

class AdminUserController {
  // Get all users
  static async getAllUsers(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const search = req.query.search || '';
      const role = req.query.role || '';
      const status = req.query.status || '';

      if (page < 1 || limit < 1) {
        return errorResponse(res, 'Page dan limit harus lebih besar dari 0', [], 400);
      }

      const result = await AdminUserService.getAllUsers(page, limit, search, role, status);

      return successResponse(res, 'Berhasil mengambil daftar user', result);
    } catch (error) {
      next(error);
    }
  }

  // Get user by ID
  static async getUserById(req, res, next) {
    try {
      const userId = parseInt(req.params.id);

      if (isNaN(userId)) {
        return errorResponse(res, 'User ID harus angka', [], 400);
      }

      const user = await AdminUserService.getUserById(userId);

      return successResponse(res, 'Berhasil mengambil data user', user);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  // Update user
  static async updateUser(req, res, next) {
    try {
      const userId = parseInt(req.params.id);

      if (isNaN(userId)) {
        return errorResponse(res, 'User ID harus angka', [], 400);
      }

      const user = await AdminUserService.updateUser(userId, req.body);

      return successResponse(res, 'User berhasil diperbarui', user);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  // Delete user (soft delete)
  static async deleteUser(req, res, next) {
    try {
      const userId = parseInt(req.params.id);

      if (isNaN(userId)) {
        return errorResponse(res, 'User ID harus angka', [], 400);
      }

      await AdminUserService.deleteUser(userId);

      return successResponse(res, 'User berhasil dihapus');
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  // Restore user
  static async restoreUser(req, res, next) {
    try {
      const userId = parseInt(req.params.id);

      if (isNaN(userId)) {
        return errorResponse(res, 'User ID harus angka', [], 400);
      }

      const user = await AdminUserService.restoreUser(userId);

      return successResponse(res, 'User berhasil dipulihkan', user);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  // Reset user password
  static async resetUserPassword(req, res, next) {
    try {
      const userId = parseInt(req.params.id);
      const { newPassword } = req.body;

      if (isNaN(userId)) {
        return errorResponse(res, 'User ID harus angka', [], 400);
      }

      if (!newPassword || newPassword.length < 6) {
        return errorResponse(res, 'Password minimal 6 karakter', [], 400);
      }

      const result = await AdminUserService.resetUserPassword(userId, newPassword);

      return successResponse(res, 'Password berhasil direset', result);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  // Get user statistics
  static async getUserStatistics(req, res, next) {
    try {
      const stats = await AdminUserService.getUserStatistics();

      return successResponse(res, 'Berhasil mengambil statistik user', stats);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AdminUserController;
