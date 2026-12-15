const LanggananService = require('../services/langgananService');
const { successResponse, errorResponse } = require('../helpers/tokenHelper');

class LanggananController {
  // Get user langganan
  static async getUserLangganan(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const status = req.query.status || '';

      if (page < 1 || limit < 1) {
        return errorResponse(res, 'Page dan limit harus lebih besar dari 0', [], 400);
      }

      const result = await LanggananService.getUserLangganan(
        req.user.user_id,
        page,
        limit,
        status
      );

      return successResponse(res, 'Berhasil mengambil daftar langganan', result);
    } catch (error) {
      next(error);
    }
  }

  // Get langganan by ID
  static async getLanggananById(req, res, next) {
    try {
      const langgananId = parseInt(req.params.id);

      if (isNaN(langgananId)) {
        return errorResponse(res, 'Langganan ID harus angka', [], 400);
      }

      const langganan = await LanggananService.getLanggananById(langgananId);

      // Check ownership
      if (langganan.user_id !== req.user.user_id) {
        return errorResponse(res, 'Akses ditolak', [], 403);
      }

      return successResponse(res, 'Berhasil mengambil data langganan', langganan);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  // Create langganan
  static async createLangganan(req, res, next) {
    try {
      const langganan = await LanggananService.createLangganan(
        req.user.user_id,
        req.body
      );

      return successResponse(res, 'Langganan berhasil dibuat', langganan, 201);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  // Pause langganan
  static async pauseLangganan(req, res, next) {
    try {
      const langgananId = parseInt(req.params.id);

      if (isNaN(langgananId)) {
        return errorResponse(res, 'Langganan ID harus angka', [], 400);
      }

      const result = await LanggananService.pauseLangganan(
        langgananId,
        req.user.user_id,
        req.body
      );

      return successResponse(res, result.message);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  // Resume langganan
  static async resumeLangganan(req, res, next) {
    try {
      const langgananId = parseInt(req.params.id);

      if (isNaN(langgananId)) {
        return errorResponse(res, 'Langganan ID harus angka', [], 400);
      }

      const result = await LanggananService.resumeLangganan(
        langgananId,
        req.user.user_id
      );

      return successResponse(res, result.message);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  // Cancel langganan
  static async cancelLangganan(req, res, next) {
    try {
      const langgananId = parseInt(req.params.id);

      if (isNaN(langgananId)) {
        return errorResponse(res, 'Langganan ID harus angka', [], 400);
      }

      const result = await LanggananService.cancelLangganan(
        langgananId,
        req.user.user_id
      );

      return successResponse(res, result.message);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  // Renew langganan
  static async renewLangganan(req, res, next) {
    try {
      const langgananId = parseInt(req.params.id);

      if (isNaN(langgananId)) {
        return errorResponse(res, 'Langganan ID harus angka', [], 400);
      }

      const result = await LanggananService.renewLangganan(
        langgananId,
        req.user.user_id,
        req.body
      );

      return successResponse(res, 'Perpanjangan langganan berhasil diajukan', result);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  // Get langganan statistics
  static async getLanggananStatistics(req, res, next) {
    try {
      const stats = await LanggananService.getLanggananStatistics();

      return successResponse(res, 'Berhasil mengambil statistik langganan', stats);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = LanggananController;
