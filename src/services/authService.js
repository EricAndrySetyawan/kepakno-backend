const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../helpers/tokenHelper');
const { logSecurityEvent, getUserIp, getDeviceInfo, getCurrentDateTime, addDaysToDate } = require('../helpers/dateHelper');

class AuthService {
  // Register user
  static async register(userData) {
    const { nama_lengkap, email, password, nomor_hp, alamat } = userData;

    try {
      // Check if user exists
      const checkUserSql = 'SELECT user_id FROM users WHERE email = ?';
      const existingUser = await db.query(checkUserSql, [email]);

      if (existingUser.length > 0) {
        const error = new Error('Email sudah terdaftar');
        error.statusCode = 409;
        throw error;
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Insert user
      const insertUserSql = `
        INSERT INTO users (nama_lengkap, email, password, nomor_hp, alamat, role)
        VALUES (?, ?, ?, ?, ?, 'pelanggan')
      `;

      const result = await db.query(insertUserSql, [
        nama_lengkap,
        email,
        hashedPassword,
        nomor_hp || null,
        alamat || null,
      ]);

      const newUserId = result.insertId;

      // Get user data
      const getUserSql = 'SELECT user_id, email, nama_lengkap, role FROM users WHERE user_id = ?';
      const user = await db.query(getUserSql, [newUserId]);

      return user[0];
    } catch (error) {
      throw error;
    }
  }

  // Login user
  static async login(email, password, ipAddress, deviceInfo) {
    try {
      // Find user
      const sql = 'SELECT * FROM users WHERE email = ? AND is_deleted = 0';
      const users = await db.query(sql, [email]);

      if (users.length === 0) {
        await logSecurityEvent(null, 'Login attempt', ipAddress, deviceInfo, 'gagal');
        const error = new Error('Email atau password salah');
        error.statusCode = 401;
        throw error;
      }

      const user = users[0];

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
        await logSecurityEvent(user.user_id, 'Login attempt gagal', ipAddress, deviceInfo, 'gagal');
        const error = new Error('Email atau password salah');
        error.statusCode = 401;
        throw error;
      }

      // Generate tokens
      const accessToken = generateAccessToken(user);
      const refreshToken = generateRefreshToken(user);

      // Save session
      const expiredAt = addDaysToDate(getCurrentDateTime(), 7);
      const sessionSql = `
        INSERT INTO user_sessions (user_id, token, refresh_token, device_info, ip_address, expired_at, status)
        VALUES (?, ?, ?, ?, ?, ?, 'aktif')
      `;

      await db.query(sessionSql, [
        user.user_id,
        accessToken,
        refreshToken,
        deviceInfo,
        ipAddress,
        expiredAt,
      ]);

      // Log successful login
      await logSecurityEvent(user.user_id, 'Login sukses', ipAddress, deviceInfo, 'sukses');

      return {
        user: {
          user_id: user.user_id,
          email: user.email,
          nama_lengkap: user.nama_lengkap,
          role: user.role,
        },
        accessToken,
        refreshToken,
      };
    } catch (error) {
      throw error;
    }
  }

  // Logout user
  static async logout(userId, token) {
    try {
      const sql = `
        UPDATE user_sessions
        SET status = 'logout', logout_at = NOW()
        WHERE user_id = ? AND token = ?
      `;

      await db.query(sql, [userId, token]);

      await logSecurityEvent(userId, 'Logout', 'unknown', 'unknown', 'sukses');

      return true;
    } catch (error) {
      throw error;
    }
  }

  // Refresh token
  static async refreshToken(refreshToken) {
    try {
      // Verify refresh token
      const decoded = verifyRefreshToken(refreshToken);

      if (!decoded) {
        const error = new Error('Refresh token tidak valid');
        error.statusCode = 401;
        throw error;
      }

      // Get user
      const userSql = 'SELECT * FROM users WHERE user_id = ? AND is_deleted = 0';
      const users = await db.query(userSql, [decoded.user_id]);

      if (users.length === 0) {
        const error = new Error('User tidak ditemukan');
        error.statusCode = 404;
        throw error;
      }

      const user = users[0];

      // Check session
      const sessionSql = `
        SELECT * FROM user_sessions
        WHERE user_id = ? AND refresh_token = ? AND status = 'aktif'
      `;
      const sessions = await db.query(sessionSql, [decoded.user_id, refreshToken]);

      if (sessions.length === 0) {
        const error = new Error('Session tidak valid');
        error.statusCode = 401;
        throw error;
      }

      // Generate new access token
      const newAccessToken = generateAccessToken(user);

      // Update session
      const updateSessionSql = `
        UPDATE user_sessions
        SET token = ?
        WHERE user_id = ? AND refresh_token = ?
      `;

      await db.query(updateSessionSql, [newAccessToken, decoded.user_id, refreshToken]);

      return {
        accessToken: newAccessToken,
        refreshToken,
      };
    } catch (error) {
      throw error;
    }
  }

  // Get current user
  static async getCurrentUser(userId) {
    try {
      const sql = `
        SELECT user_id, email, nama_lengkap, nomor_hp, alamat, foto_profil, role, created_at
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
}

module.exports = AuthService;
