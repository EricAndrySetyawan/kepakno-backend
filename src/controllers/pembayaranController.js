const PembayaranService = require('../services/pembayaranService');
const { successResponse, errorResponse } = require('../helpers/tokenHelper');

class PembayaranController {
  // Get pembayaran by pesanan
  static async getPembayaranByPesanan(req, res, next) {
    try {
      const pesananId = parseInt(req.params.pesanan_id);

      if (isNaN(pesananId)) {
        return errorResponse(res, 'Pesanan ID harus angka', [], 400);
      }

      const pembayaran = await PembayaranService.getPembayaranByPesanan(pesananId);

      return successResponse(res, 'Berhasil mengambil data pembayaran', pembayaran);
    } catch (error) {
      next(error);
    }
  }

  // Create pembayaran (upload bukti)
  static async createPembayaran(req, res, next) {
    try {
      const pesananId = parseInt(req.params.pesanan_id);

      if (isNaN(pesananId)) {
        return errorResponse(res, 'Pesanan ID harus angka', [], 400);
      }

      const pembayaranData = {
        metode_pembayaran: req.body.metode_pembayaran,
        jumlah: req.body.jumlah,
        bukti_pembayaran: req.file ? `/uploads/payment/${req.file.filename}` : null,
      };

      const pembayaran = await PembayaranService.createPembayaran(
        pesananId,
        req.user.user_id,
        pembayaranData
      );

      return successResponse(res, 'Pembayaran berhasil dibuat', pembayaran, 201);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  // Verify pembayaran (admin)
  static async verifyPembayaran(req, res, next) {
    try {
      const pembayaranId = parseInt(req.params.id);
      const { approved } = req.body;

      if (isNaN(pembayaranId)) {
        return errorResponse(res, 'Pembayaran ID harus angka', [], 400);
      }

      if (approved === undefined) {
        return errorResponse(res, 'Field approved harus diisi', [], 400);
      }

      const result = await PembayaranService.verifyPembayaran(
        pembayaranId,
        approved === true || approved === 'true'
      );

      return successResponse(res, result.message);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  // Get all pembayaran (admin)
  static async getAllPembayaran(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const status = req.query.status || '';
      const metode = req.query.metode || '';

      if (page < 1 || limit < 1) {
        return errorResponse(res, 'Page dan limit harus lebih besar dari 0', [], 400);
      }

      const result = await PembayaranService.getAllPembayaran(page, limit, status, metode);

      return successResponse(res, 'Berhasil mengambil daftar pembayaran', result);
    } catch (error) {
      next(error);
    }
  }

  // Get pembayaran statistics (admin)
  static async getPembayaranStatistics(req, res, next) {
    try {
      const stats = await PembayaranService.getPembayaranStatistics();

      return successResponse(res, 'Berhasil mengambil statistik pembayaran', stats);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = PembayaranController;
