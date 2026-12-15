const PesananService = require('../services/pesananService');
const { successResponse, errorResponse } = require('../helpers/tokenHelper');

class PesananController {
  // Get user pesanan
  static async getUserPesanan(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const status = req.query.status || '';

      if (page < 1 || limit < 1) {
        return errorResponse(res, 'Page dan limit harus lebih besar dari 0', [], 400);
      }

      const result = await PesananService.getUserPesanan(
        req.user.user_id,
        page,
        limit,
        status
      );

      return successResponse(res, 'Berhasil mengambil daftar pesanan', result);
    } catch (error) {
      next(error);
    }
  }

  // Get pesanan by ID
  static async getPesananById(req, res, next) {
    try {
      const pesananId = parseInt(req.params.id);

      if (isNaN(pesananId)) {
        return errorResponse(res, 'Pesanan ID harus angka', [], 400);
      }

      const pesanan = await PesananService.getPesananById(pesananId);

      // Check ownership if not admin
      if (req.user.role !== 'admin' && pesanan.user_id !== req.user.user_id) {
        return errorResponse(res, 'Akses ditolak', [], 403);
      }

      return successResponse(res, 'Berhasil mengambil data pesanan', pesanan);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  // Create pesanan
  static async createPesanan(req, res, next) {
    try {
      console.log('[PESANAN] CREATE REQUEST:', {
        userId: req.user.user_id,
        body: req.body,
        timestamp: new Date().toISOString()
      });
      
      const pesanan = await PesananService.createPesanan(
        req.user.user_id,
        req.body
      );

      console.log('[PESANAN] CREATE SUCCESS - ID:', pesanan.pesanan_id);
      return successResponse(res, 'Pesanan berhasil dibuat', pesanan, 201);
    } catch (error) {
      console.error('[PESANAN] CREATE ERROR:', error.message, error.stack);
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  // Cancel pesanan
  static async cancelPesanan(req, res, next) {
    try {
      const pesananId = parseInt(req.params.id);

      if (isNaN(pesananId)) {
        return errorResponse(res, 'Pesanan ID harus angka', [], 400);
      }

      const result = await PesananService.cancelPesanan(
        pesananId,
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

  // Get all pesanan (admin)
  static async getAllPesanan(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const status = req.query.status || '';
      const startDate = req.query.start_date || '';
      const endDate = req.query.end_date || '';

      console.log('[CONTROLLER] getAllPesanan:', { page, limit, status });

      if (page < 1 || limit < 1) {
        return errorResponse(res, 'Page dan limit harus lebih besar dari 0', [], 400);
      }

      const result = await PesananService.getAllPesanan(page, limit, status, startDate, endDate);

      console.log('[CONTROLLER] getAllPesanan SUCCESS - returned', result.data.length, 'items');
      return successResponse(res, 'Berhasil mengambil daftar pesanan', result);
    } catch (error) {
      console.error('[CONTROLLER] getAllPesanan ERROR:', error.message);
      next(error);
    }
  }

  // Update pesanan status (admin)
  static async updatePesananStatus(req, res, next) {
    try {
      const pesananId = parseInt(req.params.id);
      const { status } = req.body;

      if (isNaN(pesananId)) {
        return errorResponse(res, 'Pesanan ID harus angka', [], 400);
      }

      if (!status) {
        return errorResponse(res, 'Status harus diisi', [], 400);
      }

      const result = await PesananService.updatePesananStatus(pesananId, status);

      return successResponse(res, result.message);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  // Get pesanan statistics (admin)
  static async getPesananStatistics(req, res, next) {
    try {
      const stats = await PesananService.getPesananStatistics();

      return successResponse(res, 'Berhasil mengambil statistik pesanan', stats);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = PesananController;
