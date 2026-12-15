const PaketService = require('../services/paketService');
const MenuService = require('../services/menuService');
const KategoriService = require('../services/kategoriService');
const { successResponse, errorResponse } = require('../helpers/tokenHelper');

// PAKET CONTROLLERS
class PaketController {
  static async getAllPakets(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const jenis_paket = req.query.jenis_paket || '';

      if (page < 1 || limit < 1) {
        return errorResponse(res, 'Page dan limit harus lebih besar dari 0', [], 400);
      }

      const result = await PaketService.getAllPakets(page, limit, jenis_paket);

      return successResponse(res, 'Berhasil mengambil daftar paket', result);
    } catch (error) {
      next(error);
    }
  }

  static async getPaketById(req, res, next) {
    try {
      const paketId = parseInt(req.params.id);

      if (isNaN(paketId)) {
        return errorResponse(res, 'Paket ID harus angka', [], 400);
      }

      const paket = await PaketService.getPaketById(paketId);

      return successResponse(res, 'Berhasil mengambil data paket', paket);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  static async createPaket(req, res, next) {
    try {
      const paket = await PaketService.createPaket(req.body);

      return successResponse(res, 'Paket berhasil dibuat', paket, 201);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  static async updatePaket(req, res, next) {
    try {
      const paketId = parseInt(req.params.id);

      if (isNaN(paketId)) {
        return errorResponse(res, 'Paket ID harus angka', [], 400);
      }

      const paket = await PaketService.updatePaket(paketId, req.body);

      return successResponse(res, 'Paket berhasil diperbarui', paket);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  static async deletePaket(req, res, next) {
    try {
      const paketId = parseInt(req.params.id);

      if (isNaN(paketId)) {
        return errorResponse(res, 'Paket ID harus angka', [], 400);
      }

      await PaketService.deletePaket(paketId);

      return successResponse(res, 'Paket berhasil dihapus');
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  static async getPaketStatistics(req, res, next) {
    try {
      const stats = await PaketService.getPaketStatistics();

      return successResponse(res, 'Berhasil mengambil statistik paket', stats);
    } catch (error) {
      next(error);
    }
  }
}

// MENU CONTROLLERS
class MenuController {
  static async getAllMenu(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const tanggal = req.query.tanggal || '';
      const paket_id = req.query.paket_id || '';
      const kategori_id = req.query.kategori_id || '';

      if (page < 1 || limit < 1) {
        return errorResponse(res, 'Page dan limit harus lebih besar dari 0', [], 400);
      }

      const result = await MenuService.getAllMenu(page, limit, tanggal, paket_id, kategori_id);

      return successResponse(res, 'Berhasil mengambil daftar menu', result);
    } catch (error) {
      next(error);
    }
  }

  static async getMenuById(req, res, next) {
    try {
      const menuId = parseInt(req.params.id);

      if (isNaN(menuId)) {
        return errorResponse(res, 'Menu ID harus angka', [], 400);
      }

      const menu = await MenuService.getMenuById(menuId);

      return successResponse(res, 'Berhasil mengambil data menu', menu);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  static async createMenu(req, res, next) {
    try {
      const menuData = {
        ...req.body,
      };
      
      // Only add foto_menu if file was uploaded
      if (req.file?.path) {
        menuData.foto_menu = req.file.path;
      }
      
      const menu = await MenuService.createMenu(menuData);

      return successResponse(res, 'Menu berhasil dibuat', menu, 201);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  static async updateMenu(req, res, next) {
    try {
      const menuId = parseInt(req.params.id);

      if (isNaN(menuId)) {
        return errorResponse(res, 'Menu ID harus angka', [], 400);
      }

      const menuData = {
        ...req.body,
      };
      
      // Only add foto_menu if file was uploaded
      if (req.file?.path) {
        menuData.foto_menu = req.file.path;
      }
      
      const menu = await MenuService.updateMenu(menuId, menuData);

      return successResponse(res, 'Menu berhasil diperbarui', menu);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  static async deleteMenu(req, res, next) {
    try {
      const menuId = parseInt(req.params.id);

      if (isNaN(menuId)) {
        return errorResponse(res, 'Menu ID harus angka', [], 400);
      }

      await MenuService.deleteMenu(menuId);

      return successResponse(res, 'Menu berhasil dihapus');
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  static async getMenuStatistics(req, res, next) {
    try {
      const stats = await MenuService.getMenuStatistics();

      return successResponse(res, 'Berhasil mengambil statistik menu', stats);
    } catch (error) {
      next(error);
    }
  }
}

// KATEGORI CONTROLLERS
class KategoriController {
  static async getAllKategori(req, res, next) {
    try {
      const kategoris = await KategoriService.getAllKategori();

      return successResponse(res, 'Berhasil mengambil daftar kategori', kategoris);
    } catch (error) {
      next(error);
    }
  }

  static async getKategoriById(req, res, next) {
    try {
      const kategoriId = parseInt(req.params.id);

      if (isNaN(kategoriId)) {
        return errorResponse(res, 'Kategori ID harus angka', [], 400);
      }

      const kategori = await KategoriService.getKategoriById(kategoriId);

      return successResponse(res, 'Berhasil mengambil data kategori', kategori);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  static async createKategori(req, res, next) {
    try {
      const { nama_kategori } = req.body;

      if (!nama_kategori) {
        return errorResponse(res, 'Nama kategori harus diisi', [], 400);
      }

      const kategori = await KategoriService.createKategori(nama_kategori);

      return successResponse(res, 'Kategori berhasil dibuat', kategori, 201);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  static async updateKategori(req, res, next) {
    try {
      const kategoriId = parseInt(req.params.id);
      const { nama_kategori } = req.body;

      if (isNaN(kategoriId)) {
        return errorResponse(res, 'Kategori ID harus angka', [], 400);
      }

      if (!nama_kategori) {
        return errorResponse(res, 'Nama kategori harus diisi', [], 400);
      }

      const kategori = await KategoriService.updateKategori(kategoriId, nama_kategori);

      return successResponse(res, 'Kategori berhasil diperbarui', kategori);
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }

  static async deleteKategori(req, res, next) {
    try {
      const kategoriId = parseInt(req.params.id);

      if (isNaN(kategoriId)) {
        return errorResponse(res, 'Kategori ID harus angka', [], 400);
      }

      await KategoriService.deleteKategori(kategoriId);

      return successResponse(res, 'Kategori berhasil dihapus');
    } catch (error) {
      if (error.statusCode) {
        return errorResponse(res, error.message, [], error.statusCode);
      }
      next(error);
    }
  }
}

module.exports = {
  PaketController,
  MenuController,
  KategoriController,
};
