const db = require('../config/db');
const { createPagination } = require('../helpers/tokenHelper');

class PaketService {
  // Get all pakets (public)
  static async getAllPakets(page = 1, limit = 10, jenis_paket = '') {
    try {
      let whereConditions = ['is_deleted = 0'];
      let queryParams = [];

      if (jenis_paket && ['harian', 'mingguan', 'bulanan'].includes(jenis_paket)) {
        whereConditions.push('jenis_paket = ?');
        queryParams.push(jenis_paket);
      }

      const whereClause = whereConditions.join(' AND ');
      const offset = (page - 1) * limit;

      // Get total
      const countSql = `SELECT COUNT(*) as total FROM paket_catering WHERE ${whereClause}`;
      const countResult = await db.query(countSql, queryParams);
      const total = countResult[0].total;

      // Get data
      const sql = `
        SELECT paket_id, nama_paket, jenis_paket, harga, deskripsi, created_at
        FROM paket_catering
        WHERE ${whereClause}
        ORDER BY created_at DESC
        LIMIT ? OFFSET ?
      `;

      const pakets = await db.query(sql, [...queryParams, limit, offset]);

      return {
        data: pakets,
        pagination: createPagination(page, limit, total),
      };
    } catch (error) {
      throw error;
    }
  }

  // Get paket by ID
  static async getPaketById(paketId) {
    try {
      const sql = `
        SELECT paket_id, nama_paket, jenis_paket, harga, deskripsi, created_at
        FROM paket_catering
        WHERE paket_id = ? AND is_deleted = 0
      `;

      const pakets = await db.query(sql, [paketId]);

      if (pakets.length === 0) {
        const error = new Error('Paket tidak ditemukan');
        error.statusCode = 404;
        throw error;
      }

      return pakets[0];
    } catch (error) {
      throw error;
    }
  }

  // Create paket (admin)
  static async createPaket(paketData) {
    try {
      const { nama_paket, jenis_paket, harga, deskripsi } = paketData;

      const sql = `
        INSERT INTO paket_catering (nama_paket, jenis_paket, harga, deskripsi)
        VALUES (?, ?, ?, ?)
      `;

      const result = await db.query(sql, [
        nama_paket,
        jenis_paket || 'harian',
        harga,
        deskripsi || null,
      ]);

      return this.getPaketById(result.insertId);
    } catch (error) {
      throw error;
    }
  }

  // Update paket (admin)
  static async updatePaket(paketId, paketData) {
    try {
      // Check paket exists
      await this.getPaketById(paketId);

      const { nama_paket, jenis_paket, harga, deskripsi } = paketData;

      let updateFields = [];
      let updateValues = [];

      if (nama_paket !== undefined) {
        updateFields.push('nama_paket = ?');
        updateValues.push(nama_paket);
      }

      if (jenis_paket !== undefined && ['harian', 'mingguan', 'bulanan'].includes(jenis_paket)) {
        updateFields.push('jenis_paket = ?');
        updateValues.push(jenis_paket);
      }

      if (harga !== undefined) {
        updateFields.push('harga = ?');
        updateValues.push(harga);
      }

      if (deskripsi !== undefined) {
        updateFields.push('deskripsi = ?');
        updateValues.push(deskripsi);
      }

      if (updateFields.length === 0) {
        const error = new Error('Tidak ada data yang diubah');
        error.statusCode = 400;
        throw error;
      }

      updateValues.push(paketId);

      const sql = `
        UPDATE paket_catering
        SET ${updateFields.join(', ')}, updated_at = NOW()
        WHERE paket_id = ?
      `;

      await db.query(sql, updateValues);

      return this.getPaketById(paketId);
    } catch (error) {
      throw error;
    }
  }

  // Delete paket (soft delete)
  static async deletePaket(paketId) {
    try {
      // Check paket exists
      await this.getPaketById(paketId);

      const sql = `
        UPDATE paket_catering
        SET is_deleted = 1, updated_at = NOW()
        WHERE paket_id = ?
      `;

      await db.query(sql, [paketId]);

      return true;
    } catch (error) {
      throw error;
    }
  }

  // Get paket statistics
  static async getPaketStatistics() {
    try {
      const sql = `
        SELECT 
          COUNT(*) as total_pakets,
          SUM(CASE WHEN is_deleted = 0 THEN 1 ELSE 0 END) as active_pakets,
          SUM(CASE WHEN is_deleted = 1 THEN 1 ELSE 0 END) as deleted_pakets,
          AVG(harga) as average_price,
          MIN(harga) as min_price,
          MAX(harga) as max_price
        FROM paket_catering
      `;

      const result = await db.query(sql);

      return result[0];
    } catch (error) {
      throw error;
    }
  }
}

module.exports = PaketService;
