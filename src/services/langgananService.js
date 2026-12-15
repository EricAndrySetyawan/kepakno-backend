const db = require('../config/db');
const { createPagination } = require('../helpers/tokenHelper');
const { getCurrentDate, addDaysToDate } = require('../helpers/dateHelper');

class LanggananService {
  // Get all langganan for user
  static async getUserLangganan(userId, page = 1, limit = 10, status = '') {
    try {
      let whereConditions = ['l.user_id = ?'];
      let queryParams = [userId];

      if (status && ['aktif', 'dibatalkan', 'selesai'].includes(status)) {
        whereConditions.push('l.status = ?');
        queryParams.push(status);
      }

      const whereClause = whereConditions.join(' AND ');
      const offset = (page - 1) * limit;

      // Get total
      const countSql = `SELECT COUNT(*) as total FROM langganan l WHERE ${whereClause}`;
      const countResult = await db.query(countSql, queryParams);
      const total = countResult[0].total;

      // Get data
      const sql = `
        SELECT 
          l.langganan_id, l.user_id, l.paket_id, l.tanggal_mulai, l.tanggal_selesai,
          l.status, l.created_at, l.updated_at,
          p.nama_paket, p.jenis_paket, p.harga
        FROM langganan l
        JOIN paket_catering p ON l.paket_id = p.paket_id
        WHERE ${whereClause}
        ORDER BY l.created_at DESC
        LIMIT ? OFFSET ?
      `;

      const langganan = await db.query(sql, [...queryParams, limit, offset]);

      return {
        data: langganan,
        pagination: createPagination(page, limit, total),
      };
    } catch (error) {
      throw error;
    }
  }

  // Get langganan by ID
  static async getLanggananById(langgananId) {
    try {
      const sql = `
        SELECT 
          l.langganan_id, l.user_id, l.paket_id, l.tanggal_mulai, l.tanggal_selesai,
          l.status, l.created_at, l.updated_at,
          p.nama_paket, p.jenis_paket, p.harga
        FROM langganan l
        JOIN paket_catering p ON l.paket_id = p.paket_id
        WHERE l.langganan_id = ?
      `;

      const langganan = await db.query(sql, [langgananId]);

      if (langganan.length === 0) {
        const error = new Error('Langganan tidak ditemukan');
        error.statusCode = 404;
        throw error;
      }

      return langganan[0];
    } catch (error) {
      throw error;
    }
  }

  // Create langganan
  static async createLangganan(userId, langgananData) {
    try {
      const { paket_id, tanggal_mulai, tanggal_selesai } = langgananData;

      // Validate paket exists
      const paketSql = 'SELECT paket_id FROM paket_catering WHERE paket_id = ? AND is_deleted = 0';
      const pakets = await db.query(paketSql, [paket_id]);

      if (pakets.length === 0) {
        const error = new Error('Paket tidak ditemukan');
        error.statusCode = 404;
        throw error;
      }

      // Validate dates
      if (new Date(tanggal_mulai) >= new Date(tanggal_selesai)) {
        const error = new Error('Tanggal selesai harus lebih besar dari tanggal mulai');
        error.statusCode = 400;
        throw error;
      }

      const sql = `
        INSERT INTO langganan (user_id, paket_id, tanggal_mulai, tanggal_selesai, status)
        VALUES (?, ?, ?, ?, 'aktif')
      `;

      const result = await db.query(sql, [userId, paket_id, tanggal_mulai, tanggal_selesai]);

      return this.getLanggananById(result.insertId);
    } catch (error) {
      throw error;
    }
  }

  // Pause langganan
  static async pauseLangganan(langgananId, userId, pauseData) {
    try {
      // Check langganan exists and belongs to user
      const langganan = await this.getLanggananById(langgananId);

      if (langganan.user_id !== userId) {
        const error = new Error('Akses ditolak');
        error.statusCode = 403;
        throw error;
      }

      if (langganan.status !== 'aktif') {
        const error = new Error('Hanya langganan aktif yang dapat di-pause');
        error.statusCode = 400;
        throw error;
      }

      const { tanggal_mulai_pause, tanggal_selesai_pause, alasan } = pauseData;

      // Validate dates
      if (new Date(tanggal_mulai_pause) >= new Date(tanggal_selesai_pause)) {
        const error = new Error('Tanggal selesai pause harus lebih besar dari tanggal mulai pause');
        error.statusCode = 400;
        throw error;
      }

      const sql = `
        INSERT INTO pause_langganan (langganan_id, tanggal_mulai_pause, tanggal_selesai_pause, alasan, status)
        VALUES (?, ?, ?, ?, 'aktif')
      `;

      await db.query(sql, [langgananId, tanggal_mulai_pause, tanggal_selesai_pause, alasan || null]);

      return { message: 'Langganan berhasil di-pause' };
    } catch (error) {
      throw error;
    }
  }

  // Resume langganan
  static async resumeLangganan(langgananId, userId) {
    try {
      // Check langganan exists and belongs to user
      const langganan = await this.getLanggananById(langgananId);

      if (langganan.user_id !== userId) {
        const error = new Error('Akses ditolak');
        error.statusCode = 403;
        throw error;
      }

      const connection = await db.getConnection();

      try {
        await connection.beginTransaction();

        // Set active pause to selesai
        const updatePauseSql = `
          UPDATE pause_langganan
          SET status = 'selesai'
          WHERE langganan_id = ? AND status = 'aktif'
        `;
        await connection.query(updatePauseSql, [langgananId]);

        await connection.commit();

        return { message: 'Langganan berhasil di-resume' };
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    } catch (error) {
      throw error;
    }
  }

  // Cancel langganan
  static async cancelLangganan(langgananId, userId) {
    try {
      // Check langganan exists and belongs to user
      const langganan = await this.getLanggananById(langgananId);

      if (langganan.user_id !== userId) {
        const error = new Error('Akses ditolak');
        error.statusCode = 403;
        throw error;
      }

      if (langganan.status === 'dibatalkan') {
        const error = new Error('Langganan sudah dibatalkan');
        error.statusCode = 400;
        throw error;
      }

      const sql = `
        UPDATE langganan
        SET status = 'dibatalkan', updated_at = NOW()
        WHERE langganan_id = ?
      `;

      await db.query(sql, [langgananId]);

      return { message: 'Langganan berhasil dibatalkan' };
    } catch (error) {
      throw error;
    }
  }

  // Renew langganan
  static async renewLangganan(langgananId, userId, renewData) {
    try {
      // Check langganan exists and belongs to user
      const langganan = await this.getLanggananById(langgananId);

      if (langganan.user_id !== userId) {
        const error = new Error('Akses ditolak');
        error.statusCode = 403;
        throw error;
      }

      const { durasi } = renewData;

      if (!['harian', 'mingguan', 'bulanan'].includes(durasi)) {
        const error = new Error('Durasi tidak valid');
        error.statusCode = 400;
        throw error;
      }

      // Calculate new end date
      let daysToAdd = 1;
      if (durasi === 'mingguan') daysToAdd = 7;
      if (durasi === 'bulanan') daysToAdd = 30;

      const newEndDate = addDaysToDate(langganan.tanggal_selesai, daysToAdd);

      const sql = `
        INSERT INTO subscription_renewal (langganan_id, tanggal_perpanjangan, durasi, status)
        VALUES (?, NOW(), ?, 'pending')
      `;

      const result = await db.query(sql, [langgananId, durasi]);

      return { renewal_id: result.insertId, newEndDate };
    } catch (error) {
      throw error;
    }
  }

  // Check and update expired langganan
  static async updateExpiredLangganan() {
    try {
      const sql = `
        UPDATE langganan
        SET status = 'selesai', updated_at = NOW()
        WHERE status = 'aktif' AND tanggal_selesai < CURDATE()
      `;

      const result = await db.query(sql);

      return { updated: result.affectedRows };
    } catch (error) {
      throw error;
    }
  }

  // Get langganan statistics
  static async getLanggananStatistics() {
    try {
      const sql = `
        SELECT 
          COUNT(*) as total_langganan,
          SUM(CASE WHEN status = 'aktif' THEN 1 ELSE 0 END) as active_langganan,
          SUM(CASE WHEN status = 'dibatalkan' THEN 1 ELSE 0 END) as canceled_langganan,
          SUM(CASE WHEN status = 'selesai' THEN 1 ELSE 0 END) as completed_langganan
        FROM langganan
      `;

      const result = await db.query(sql);

      return result[0];
    } catch (error) {
      throw error;
    }
  }
}

module.exports = LanggananService;
