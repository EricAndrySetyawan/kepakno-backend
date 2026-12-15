const db = require('../config/db');
const { getCurrentDateTime } = require('../helpers/dateHelper');

class UserService {
  // Get user profile
  static async getUserProfile(userId) {
    try {
      const sql = `
        SELECT user_id, email, nama_lengkap, nomor_hp, alamat, foto_profil, role, created_at, updated_at
        FROM users
        WHERE user_id = ? AND is_deleted = 0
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

  // Update user profile
  static async updateUserProfile(userId, userData) {
    try {
      const { nama_lengkap, nomor_hp, alamat, foto_profil } = userData;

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

      if (foto_profil !== undefined) {
        updateFields.push('foto_profil = ?');
        updateValues.push(foto_profil);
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
        WHERE user_id = ? AND is_deleted = 0
      `;

      await db.query(sql, updateValues);

      // Return updated user
      return this.getUserProfile(userId);
    } catch (error) {
      throw error;
    }
  }

  // Get user addresses
  static async getUserAddresses(userId) {
    try {
      const sql = `
        SELECT alamat_id, user_id, label_alamat, alamat, catatan, is_default, created_at
        FROM alamat_tambahan
        WHERE user_id = ?
        ORDER BY is_default DESC, created_at DESC
      `;

      return await db.query(sql, [userId]);
    } catch (error) {
      throw error;
    }
  }

  // Create address
  static async createAddress(userId, addressData) {
    try {
      const { label_alamat, alamat, catatan, is_default } = addressData;

      // If is_default is true, unset other default addresses
      if (is_default) {
        const unsetDefaultSql = `
          UPDATE alamat_tambahan
          SET is_default = 0
          WHERE user_id = ?
        `;
        await db.query(unsetDefaultSql, [userId]);
      }

      const sql = `
        INSERT INTO alamat_tambahan (user_id, label_alamat, alamat, catatan, is_default)
        VALUES (?, ?, ?, ?, ?)
      `;

      const result = await db.query(sql, [
        userId,
        label_alamat,
        alamat,
        catatan || null,
        is_default ? 1 : 0,
      ]);

      // Return created address
      const getAddressSql = 'SELECT * FROM alamat_tambahan WHERE alamat_id = ?';
      const addresses = await db.query(getAddressSql, [result.insertId]);

      return addresses[0];
    } catch (error) {
      throw error;
    }
  }

  // Update address
  static async updateAddress(addressId, userId, addressData) {
    try {
      // Verify address belongs to user
      const checkSql = 'SELECT * FROM alamat_tambahan WHERE alamat_id = ? AND user_id = ?';
      const addresses = await db.query(checkSql, [addressId, userId]);

      if (addresses.length === 0) {
        const error = new Error('Alamat tidak ditemukan');
        error.statusCode = 404;
        throw error;
      }

      const { label_alamat, alamat, catatan, is_default } = addressData;

      // If is_default is true, unset other default addresses
      if (is_default) {
        const unsetDefaultSql = `
          UPDATE alamat_tambahan
          SET is_default = 0
          WHERE user_id = ? AND alamat_id != ?
        `;
        await db.query(unsetDefaultSql, [userId, addressId]);
      }

      let updateFields = [];
      let updateValues = [];

      if (label_alamat !== undefined) {
        updateFields.push('label_alamat = ?');
        updateValues.push(label_alamat);
      }

      if (alamat !== undefined) {
        updateFields.push('alamat = ?');
        updateValues.push(alamat);
      }

      if (catatan !== undefined) {
        updateFields.push('catatan = ?');
        updateValues.push(catatan);
      }

      if (is_default !== undefined) {
        updateFields.push('is_default = ?');
        updateValues.push(is_default ? 1 : 0);
      }

      updateValues.push(addressId);
      updateValues.push(userId);

      const sql = `
        UPDATE alamat_tambahan
        SET ${updateFields.join(', ')}, updated_at = NOW()
        WHERE alamat_id = ? AND user_id = ?
      `;

      await db.query(sql, updateValues);

      // Return updated address
      const getAddressSql = 'SELECT * FROM alamat_tambahan WHERE alamat_id = ?';
      const updatedAddresses = await db.query(getAddressSql, [addressId]);

      return updatedAddresses[0];
    } catch (error) {
      throw error;
    }
  }

  // Delete address
  static async deleteAddress(addressId, userId) {
    try {
      // Verify address belongs to user
      const checkSql = 'SELECT * FROM alamat_tambahan WHERE alamat_id = ? AND user_id = ?';
      const addresses = await db.query(checkSql, [addressId, userId]);

      if (addresses.length === 0) {
        const error = new Error('Alamat tidak ditemukan');
        error.statusCode = 404;
        throw error;
      }

      const sql = 'DELETE FROM alamat_tambahan WHERE alamat_id = ? AND user_id = ?';
      await db.query(sql, [addressId, userId]);

      // If deleted address was default, set another as default
      const getAddressesSql = 'SELECT * FROM alamat_tambahan WHERE user_id = ? LIMIT 1';
      const remainingAddresses = await db.query(getAddressesSql, [userId]);

      if (remainingAddresses.length > 0) {
        const setDefaultSql = `
          UPDATE alamat_tambahan
          SET is_default = 1
          WHERE alamat_id = ?
        `;
        await db.query(setDefaultSql, [remainingAddresses[0].alamat_id]);
      }

      return true;
    } catch (error) {
      throw error;
    }
  }

  // Set default address
  static async setDefaultAddress(addressId, userId) {
    try {
      // Verify address belongs to user
      const checkSql = 'SELECT * FROM alamat_tambahan WHERE alamat_id = ? AND user_id = ?';
      const addresses = await db.query(checkSql, [addressId, userId]);

      if (addresses.length === 0) {
        const error = new Error('Alamat tidak ditemukan');
        error.statusCode = 404;
        throw error;
      }

      const connection = await db.getConnection();

      try {
        await connection.beginTransaction();

        // Unset all default addresses
        const unsetDefaultSql = `
          UPDATE alamat_tambahan
          SET is_default = 0
          WHERE user_id = ?
        `;
        await connection.query(unsetDefaultSql, [userId]);

        // Set this address as default
        const setDefaultSql = `
          UPDATE alamat_tambahan
          SET is_default = 1
          WHERE alamat_id = ?
        `;
        await connection.query(setDefaultSql, [addressId]);

        await connection.commit();

        // Return updated address
        const getAddressSql = 'SELECT * FROM alamat_tambahan WHERE alamat_id = ?';
        const updatedAddresses = await db.query(getAddressSql, [addressId]);

        return updatedAddresses[0];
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
}

module.exports = UserService;
