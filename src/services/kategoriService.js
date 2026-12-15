const db = require('../config/db');

class KategoriService {
  // Get all kategori
  static async getAllKategori() {
    try {
      const sql = `
        SELECT kategori_id, nama_kategori, created_at
        FROM kategori_menu
        ORDER BY nama_kategori ASC
      `;

      return await db.query(sql);
    } catch (error) {
      throw error;
    }
  }

  // Get kategori by ID
  static async getKategoriById(kategoriId) {
    try {
      const sql = `
        SELECT kategori_id, nama_kategori, created_at
        FROM kategori_menu
        WHERE kategori_id = ?
      `;

      const kategoris = await db.query(sql, [kategoriId]);

      if (kategoris.length === 0) {
        const error = new Error('Kategori tidak ditemukan');
        error.statusCode = 404;
        throw error;
      }

      return kategoris[0];
    } catch (error) {
      throw error;
    }
  }

  // Create kategori (admin)
  static async createKategori(nama_kategori) {
    try {
      // Check if kategori already exists
      const checkSql = 'SELECT kategori_id FROM kategori_menu WHERE nama_kategori = ?';
      const existingKategoris = await db.query(checkSql, [nama_kategori]);

      if (existingKategoris.length > 0) {
        const error = new Error('Kategori sudah ada');
        error.statusCode = 409;
        throw error;
      }

      const sql = 'INSERT INTO kategori_menu (nama_kategori) VALUES (?)';

      const result = await db.query(sql, [nama_kategori]);

      return this.getKategoriById(result.insertId);
    } catch (error) {
      throw error;
    }
  }

  // Update kategori (admin)
  static async updateKategori(kategoriId, nama_kategori) {
    try {
      // Check kategori exists
      await this.getKategoriById(kategoriId);

      // Check if new name already exists
      const checkSql = 'SELECT kategori_id FROM kategori_menu WHERE nama_kategori = ? AND kategori_id != ?';
      const existingKategoris = await db.query(checkSql, [nama_kategori, kategoriId]);

      if (existingKategoris.length > 0) {
        const error = new Error('Kategori dengan nama tersebut sudah ada');
        error.statusCode = 409;
        throw error;
      }

      const sql = `
        UPDATE kategori_menu
        SET nama_kategori = ?
        WHERE kategori_id = ?
      `;

      await db.query(sql, [nama_kategori, kategoriId]);

      return this.getKategoriById(kategoriId);
    } catch (error) {
      throw error;
    }
  }

  // Delete kategori (admin)
  static async deleteKategori(kategoriId) {
    try {
      // Check kategori exists
      await this.getKategoriById(kategoriId);

      // Check if kategori is used in menu
      const checkMenuSql = 'SELECT COUNT(*) as count FROM menu_harian WHERE kategori_id = ? AND is_deleted = 0';
      const menuResult = await db.query(checkMenuSql, [kategoriId]);

      if (menuResult[0].count > 0) {
        const error = new Error('Kategori tidak dapat dihapus karena masih digunakan dalam menu');
        error.statusCode = 400;
        throw error;
      }

      const sql = 'DELETE FROM kategori_menu WHERE kategori_id = ?';

      await db.query(sql, [kategoriId]);

      return true;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = KategoriService;
