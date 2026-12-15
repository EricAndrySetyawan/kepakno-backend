const UserService = require('../services/userService');
const { successResponse, errorResponse } = require('../helpers/tokenHelper');

class UserController {
  // Get profile
  static async getProfile(req, res, next) {
    try {
      const user = await UserService.getUserProfile(req.user.user_id);

      return successResponse(res, 'Berhasil mengambil profil', user);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  // Update profile
  static async updateProfile(req, res, next) {
    try {
      const userData = {
        nama_lengkap: req.body.nama_lengkap,
        nomor_hp: req.body.nomor_hp,
        alamat: req.body.alamat,
        foto_profil: req.file ? `/uploads/profile/${req.file.filename}` : undefined,
      };

      const user = await UserService.updateUserProfile(req.user.user_id, userData);

      return successResponse(res, 'Profil berhasil diperbarui', user);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  // Get addresses
  static async getAddresses(req, res, next) {
    try {
      const addresses = await UserService.getUserAddresses(req.user.user_id);

      return successResponse(res, 'Berhasil mengambil daftar alamat', addresses);
    } catch (error) {
      next(error);
    }
  }

  // Create address
  static async createAddress(req, res, next) {
    try {
      const address = await UserService.createAddress(req.user.user_id, req.body);

      return successResponse(res, 'Alamat berhasil ditambahkan', address, 201);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  // Update address
  static async updateAddress(req, res, next) {
    try {
      const addressId = parseInt(req.params.id);

      const address = await UserService.updateAddress(addressId, req.user.user_id, req.body);

      return successResponse(res, 'Alamat berhasil diperbarui', address);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  // Delete address
  static async deleteAddress(req, res, next) {
    try {
      const addressId = parseInt(req.params.id);

      await UserService.deleteAddress(addressId, req.user.user_id);

      return successResponse(res, 'Alamat berhasil dihapus');
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  // Set default address
  static async setDefaultAddress(req, res, next) {
    try {
      const addressId = parseInt(req.params.id);

      const address = await UserService.setDefaultAddress(addressId, req.user.user_id);

      return successResponse(res, 'Alamat berhasil dijadikan default', address);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }
}

module.exports = UserController;
