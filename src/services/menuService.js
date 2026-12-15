const db = require('../config/db');
const { createPagination } = require('../helpers/tokenHelper');

class MenuService {
  // Get all menu (public)
  static async getAllMenu(page = 1, limit = 10, tanggal = '', paketId = '', kategoriId = '') {
    try {
      let whereConditions = ['m.is_deleted = 0'];
      let queryParams = [];

      if (tanggal) {
        whereConditions.push('m.tanggal_menu = ?');
        queryParams.push(tanggal);
      }

      if (paketId) {
        whereConditions.push('m.paket_id = ?');
        queryParams.push(parseInt(paketId));
      }

      if (kategoriId) {
        whereConditions.push('m.kategori_id = ?');
        queryParams.push(parseInt(kategoriId));
      }

      const whereClause = whereConditions.join(' AND ');
      const offset = (page - 1) * limit;

      // Get total
      const countSql = `SELECT COUNT(*) as total FROM menu_harian m WHERE ${whereClause}`;
      const countResult = await db.query(countSql, queryParams);
      const total = countResult[0].total;

      // Get data
      const sql = `
        SELECT 
          m.menu_id, m.paket_id, m.kategori_id, m.tanggal_menu, m.nama_menu, 
          m.deskripsi, m.harga_menu, m.stok, m.foto_menu,
          p.nama_paket,
          k.nama_kategori
        FROM menu_harian m
        JOIN paket_catering p ON m.paket_id = p.paket_id
        JOIN kategori_menu k ON m.kategori_id = k.kategori_id
        WHERE ${whereClause}
        ORDER BY m.tanggal_menu DESC
        LIMIT ? OFFSET ?
      `;

      const menu = await db.query(sql, [...queryParams, limit, offset]);

      return {
        data: menu,
        pagination: createPagination(page, limit, total),
      };
    } catch (error) {
      throw error;
    }
  }

  // Get menu by ID
  static async getMenuById(menuId) {
    try {
      const sql = `
        SELECT 
          m.menu_id, m.paket_id, m.kategori_id, m.tanggal_menu, m.nama_menu, 
          m.deskripsi, m.harga_menu, m.stok, m.foto_menu,
          p.nama_paket,
          k.nama_kategori
        FROM menu_harian m
        JOIN paket_catering p ON m.paket_id = p.paket_id
        JOIN kategori_menu k ON m.kategori_id = k.kategori_id
        WHERE m.menu_id = ? AND m.is_deleted = 0
      `;

      const menu = await db.query(sql, [menuId]);

      if (menu.length === 0) {
        const error = new Error('Menu tidak ditemukan');
        error.statusCode = 404;
        throw error;
      }

      return menu[0];
    } catch (error) {
      throw error;
    }
  }

  // Create menu (admin)
  static async createMenu(menuData) {
    try {
      const { paket_id, kategori_id, tanggal_menu, nama_menu, deskripsi, harga_menu, stok, foto_menu } = menuData;

      // Validate paket and kategori exist
      const paketSql = 'SELECT paket_id FROM paket_catering WHERE paket_id = ?';
      const pakets = await db.query(paketSql, [paket_id]);

      if (pakets.length === 0) {
        const error = new Error('Paket tidak ditemukan');
        error.statusCode = 404;
        throw error;
      }

      const kategoriSql = 'SELECT kategori_id FROM kategori_menu WHERE kategori_id = ?';
      const kategoris = await db.query(kategoriSql, [kategori_id]);

      if (kategoris.length === 0) {
        const error = new Error('Kategori tidak ditemukan');
        error.statusCode = 404;
        throw error;
      }

      const sql = `
        INSERT INTO menu_harian (paket_id, kategori_id, tanggal_menu, nama_menu, deskripsi, harga_menu, stok, foto_menu)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const result = await db.query(sql, [
        paket_id,
        kategori_id,
        tanggal_menu,
        nama_menu,
        deskripsi || null,
        harga_menu,
        stok || 0,
        foto_menu || null,
      ]);

      return this.getMenuById(result.insertId);
    } catch (error) {
      throw error;
    }
  }

  // Update menu (admin)
  static async updateMenu(menuId, menuData) {
    try {
      // Check menu exists
      await this.getMenuById(menuId);

      const { paket_id, kategori_id, tanggal_menu, nama_menu, deskripsi, harga_menu, stok, foto_menu } = menuData;

      let updateFields = [];
      let updateValues = [];

      if (paket_id !== undefined) {
        updateFields.push('paket_id = ?');
        updateValues.push(paket_id);
      }

      if (kategori_id !== undefined) {
        updateFields.push('kategori_id = ?');
        updateValues.push(kategori_id);
      }

      if (tanggal_menu !== undefined) {
        updateFields.push('tanggal_menu = ?');
        updateValues.push(tanggal_menu);
      }

      if (nama_menu !== undefined) {
        updateFields.push('nama_menu = ?');
        updateValues.push(nama_menu);
      }

      if (deskripsi !== undefined) {
        updateFields.push('deskripsi = ?');
        updateValues.push(deskripsi);
      }

      if (harga_menu !== undefined) {
        updateFields.push('harga_menu = ?');
        updateValues.push(harga_menu);
      }

      if (stok !== undefined) {
        updateFields.push('stok = ?');
        updateValues.push(stok);
      }

      if (foto_menu !== undefined && foto_menu !== null) {
        updateFields.push('foto_menu = ?');
        updateValues.push(foto_menu);
      }

      if (updateFields.length === 0) {
        const error = new Error('Tidak ada data yang diubah');
        error.statusCode = 400;
        throw error;
      }

      updateValues.push(menuId);

      const sql = `
        UPDATE menu_harian
        SET ${updateFields.join(', ')}, updated_at = NOW()
        WHERE menu_id = ?
      `;

      await db.query(sql, updateValues);

      return this.getMenuById(menuId);
    } catch (error) {
      throw error;
    }
  }

  // Delete menu (soft delete)
  static async deleteMenu(menuId) {
    try {
      // Check menu exists
      await this.getMenuById(menuId);

      const sql = `
        UPDATE menu_harian
        SET is_deleted = 1, updated_at = NOW()
        WHERE menu_id = ?
      `;

      await db.query(sql, [menuId]);

      return true;
    } catch (error) {
      throw error;
    }
  }

  // Decrease stock
  static async decreaseStock(menuId, quantity) {
    try {
      const sql = `
        UPDATE menu_harian
        SET stok = stok - ?
        WHERE menu_id = ? AND stok >= ?
      `;

      const result = await db.query(sql, [quantity, menuId, quantity]);

      if (result.affectedRows === 0) {
        const error = new Error('Stok tidak cukup atau menu tidak ditemukan');
        error.statusCode = 400;
        throw error;
      }

      return true;
    } catch (error) {
      throw error;
    }
  }

  // Get menu statistics
  static async getMenuStatistics() {
    try {
      const sql = `
        SELECT 
          COUNT(*) as total_menu,
          SUM(CASE WHEN is_deleted = 0 THEN 1 ELSE 0 END) as active_menu,
          SUM(CASE WHEN is_deleted = 1 THEN 1 ELSE 0 END) as deleted_menu,
          SUM(stok) as total_stok,
          AVG(harga_menu) as average_price
        FROM menu_harian
      `;

      const result = await db.query(sql);

      return result[0];
    } catch (error) {
      throw error;
    }
  }
}

module.exports = MenuService;
