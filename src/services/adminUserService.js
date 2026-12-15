const db = require('../config/db');
const bcrypt = require('bcryptjs');
const { createPagination } = require('../helpers/tokenHelper');

class AdminUserService {
  // Get all users (with filter and search)
  static async getAllUsers(page = 1, limit = 10, search = '', role = '', status = '') {
    try {
      let whereConditions = ['is_deleted = 0'];
      let queryParams = [];

      // Search by name or email
      if (search) {
        whereConditions.push('(nama_lengkap LIKE ? OR email LIKE ?)');
        queryParams.push(`%${search}%`, `%${search}%`);
      }

      // Filter by role
      if (role && ['admin', 'pelanggan'].includes(role)) {
        whereConditions.push('role = ?');
        queryParams.push(role);
      }

      // Filter by status
      if (status === 'active') {
        whereConditions.push('is_deleted = 0');
      } else if (status === 'deleted') {
        whereConditions.push('is_deleted = 1');
      }

      const whereClause = whereConditions.join(' AND ');
      const offset = (page - 1) * limit;

      // Get total
      const countSql = `SELECT COUNT(*) as total FROM users WHERE ${whereClause}`;
      const countResult = await db.query(countSql, queryParams);
      const total = countResult[0].total;

      // Get data
      const sql = `
        SELECT user_id, email, nama_lengkap, nomor_hp, alamat, role, is_deleted, created_at, updated_at
        FROM users
        WHERE ${whereClause}
        ORDER BY created_at DESC
        LIMIT ? OFFSET ?
      `;

      const users = await db.query(sql, [...queryParams, limit, offset]);

      return {
        data: users,
        pagination: createPagination(page, limit, total),
      };
    } catch (error) {
      throw error;
    }
  }

  // Get user by ID
  static async getUserById(userId) {
    try {
      const sql = `
        SELECT user_id, email, nama_lengkap, nomor_hp, alamat, foto_profil, role, is_deleted, created_at, updated_at
        FROM users
        WHERE user_id = ?
      `;

      const users = await db.query(sql, [userId]);

      if (users.length === 0) {
        const error = new Error('User tidak ditemukan');
        error.statusCode = 404;
        throw error;
      }

      return users[0];
    } catch (error) {
      throw error;
    }
  }

  // Update user (admin)
  static async updateUser(userId, userData) {
    try {
      // Check user exists
      const existingUsers = await this.getUserById(userId);

      const { nama_lengkap, nomor_hp, alamat, role, is_deleted } = userData;

      let updateFields = [];
      let updateValues = [];

      if (nama_lengkap !== undefined) {
        updateFields.push('nama_lengkap = ?');
        updateValues.push(nama_lengkap);
      }

      if (nomor_hp !== undefined) {
        updateFields.push('nomor_hp = ?');
        updateValues.push(nomor_hp);
      }

      if (alamat !== undefined) {
        updateFields.push('alamat = ?');
        updateValues.push(alamat);
      }

      if (role !== undefined && ['admin', 'pelanggan'].includes(role)) {
        updateFields.push('role = ?');
        updateValues.push(role);
      }

      if (is_deleted !== undefined) {
        updateFields.push('is_deleted = ?');
        updateValues.push(is_deleted ? 1 : 0);
      }

      if (updateFields.length === 0) {
        const error = new Error('Tidak ada data yang diubah');
        error.statusCode = 400;
        throw error;
      }

      updateValues.push(userId);

      const sql = `
        UPDATE users
        SET ${updateFields.join(', ')}, updated_at = NOW()
        WHERE user_id = ?
      `;

      await db.query(sql, updateValues);

      // Return updated user
      return this.getUserById(userId);
    } catch (error) {
      throw error;
    }
  }

  // Delete user (soft delete)
  static async deleteUser(userId) {
    try {
      // Check user exists
      await this.getUserById(userId);

      const sql = `
        UPDATE users
        SET is_deleted = 1, updated_at = NOW()
        WHERE user_id = ?
      `;

      await db.query(sql, [userId]);

      return true;
    } catch (error) {
      throw error;
    }
  }

  // Restore user
  static async restoreUser(userId) {
    try {
      const sql = `
        UPDATE users
        SET is_deleted = 0, updated_at = NOW()
        WHERE user_id = ?
      `;

      await db.query(sql, [userId]);

      return this.getUserById(userId);
    } catch (error) {
      throw error;
    }
  }

  // Reset user password (admin)
  static async resetUserPassword(userId, newPassword) {
    try {
      // Check user exists
      await this.getUserById(userId);

      // Hash password
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      const sql = `
        UPDATE users
        SET password = ?, updated_at = NOW()
        WHERE user_id = ?
      `;

      await db.query(sql, [hashedPassword, userId]);

      return { message: 'Password berhasil direset' };
    } catch (error) {
      throw error;
    }
  }

  // Get user statistics
  static async getUserStatistics() {
    try {
      const sql = `
        SELECT 
          COUNT(*) as total_users,
          SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as total_admin,
          SUM(CASE WHEN role = 'pelanggan' THEN 1 ELSE 0 END) as total_pelanggan,
          SUM(CASE WHEN is_deleted = 0 THEN 1 ELSE 0 END) as active_users,
          SUM(CASE WHEN is_deleted = 1 THEN 1 ELSE 0 END) as deleted_users
        FROM users
      `;

      const result = await db.query(sql);

      return result[0];
    } catch (error) {
      throw error;
    }
  }
}

module.exports = AdminUserService;
