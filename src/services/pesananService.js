const db = require('../config/db');
const { createPagination } = require('../helpers/tokenHelper');
const { addDaysToDate } = require('../helpers/dateHelper');
const MenuService = require('./menuService');

class PesananService {
  // Get pesanan for user
  static async getUserPesanan(userId, page = 1, limit = 10, status = '') {
    try {
      let whereConditions = ['p.user_id = ?'];
      let queryParams = [userId];

      if (status) {
        whereConditions.push('p.status_pesanan = ?');
        queryParams.push(status);
      }

      const whereClause = whereConditions.join(' AND ');
      const offset = (page - 1) * limit;

      // Get total
      const countSql = `SELECT COUNT(*) as total FROM pesanan p WHERE ${whereClause}`;
      const countResult = await db.query(countSql, queryParams);
      const total = countResult[0].total;

      // Get data
      const sql = `
        SELECT 
          p.pesanan_id, p.user_id, p.langganan_id, p.tanggal_pesanan, 
          p.tanggal_pengiriman, p.waktu_pengiriman,
          p.total_harga, p.status_pesanan, p.catatan,
          COUNT(dp.detail_id) as item_count
        FROM pesanan p
        LEFT JOIN detail_pesanan dp ON p.pesanan_id = dp.pesanan_id
        WHERE ${whereClause}
        GROUP BY p.pesanan_id
        ORDER BY p.tanggal_pesanan DESC
        LIMIT ? OFFSET ?
      `;

      const pesanan = await db.query(sql, [...queryParams, limit, offset]);

      return {
        data: pesanan,
        pagination: createPagination(page, limit, total),
      };
    } catch (error) {
      throw error;
    }
  }

  // Get pesanan by ID
  static async getPesananById(pesananId) {
    try {
      const sql = `
        SELECT 
          p.pesanan_id, p.pesanan_id as id, p.user_id, p.langganan_id, p.tanggal_pesanan, 
          p.tanggal_pengiriman, p.waktu_pengiriman, p.total_harga, p.total_harga as total, p.status_pesanan, p.catatan,
          u.nama_lengkap as nama, u.email, u.nomor_hp as phone, u.alamat as address,
          COUNT(dp.detail_id) as item_count
        FROM pesanan p
        LEFT JOIN users u ON p.user_id = u.user_id
        LEFT JOIN detail_pesanan dp ON p.pesanan_id = dp.pesanan_id
        WHERE p.pesanan_id = ?
        GROUP BY p.pesanan_id
      `;

      const pesanan = await db.query(sql, [pesananId]);

      if (pesanan.length === 0) {
        const error = new Error('Pesanan tidak ditemukan');
        error.statusCode = 404;
        throw error;
      }

      // Get detail pesanan
      const detailSql = `
        SELECT 
          dp.detail_id, dp.pesanan_id, dp.menu_id, dp.jumlah, dp.subtotal,
          m.nama_menu, m.harga_menu, m.foto_menu
        FROM detail_pesanan dp
        JOIN menu_harian m ON dp.menu_id = m.menu_id
        WHERE dp.pesanan_id = ?
      `;

      const details = await db.query(detailSql, [pesananId]);

      return {
        ...pesanan[0],
        details,
      };
    } catch (error) {
      throw error;
    }
  }

  // Create pesanan
  static async createPesanan(userId, pesananData) {
    try {
      console.log('[SERVICE] createPesanan called:', { userId, itemsCount: pesananData.items?.length });
      
      const { langganan_id, items, voucher_code, catatan } = pesananData;

      // Validate items
      if (!items || !Array.isArray(items) || items.length === 0) {
        const error = new Error('Items tidak valid');
        error.statusCode = 400;
        throw error;
      }

      console.log('[SERVICE] Validating items...');

      // Validate each item
      for (const item of items) {
        const menuId = parseInt(item.menu_id);
        const jumlah = parseInt(item.jumlah);
        
        if (isNaN(menuId) || menuId <= 0) {
          const error = new Error(`Menu ID tidak valid: ${item.menu_id}`);
          error.statusCode = 400;
          throw error;
        }
        
        if (isNaN(jumlah) || jumlah <= 0) {
          const error = new Error(`Jumlah tidak valid: ${item.jumlah}`);
          error.statusCode = 400;
          throw error;
        }
      }

      const connection = await db.getConnection();

      try {
        await connection.beginTransaction();
        console.log('[SERVICE] Transaction started');

        // Calculate total
        let totalHarga = 0;
        const detailItems = [];

        for (const item of items) {
          const menu_id = parseInt(item.menu_id);
          const jumlah = parseInt(item.jumlah);

          // Get menu details with explicit columns
          const menuSql = `
            SELECT menu_id, nama_menu, harga_menu, stok 
            FROM menu_harian 
            WHERE menu_id = ? AND is_deleted = 0
          `;
          const queryResult = await connection.query(menuSql, [menu_id]);
          // connection.query() returns [rows, fields] format
          const menus = Array.isArray(queryResult[0]) ? queryResult[0] : queryResult;

          if (!menus || menus.length === 0) {
            throw new Error(`Menu ${menu_id} tidak ditemukan`);
          }

          const menu = menus[0];

          // Check stock
          if (menu.stok < jumlah) {
            throw new Error(`Stok ${menu.nama_menu} tidak cukup`);
          }

          const subtotal = parseFloat(menu.harga_menu || 0) * jumlah;
          totalHarga += subtotal;

          console.log('[SERVICE] Item calculated:', { menu_id, nama: menu.nama_menu, harga: menu.harga_menu, jumlah, subtotal });

          detailItems.push({
            menu_id,
            jumlah,
            subtotal,
            harga_menu: menu.harga_menu,
          });
        }

        console.log('[SERVICE] Total harga before voucher:', totalHarga);

        // Apply voucher if provided
        if (voucher_code) {
          const voucherSql = `
            SELECT * FROM voucher 
            WHERE kode_voucher = ? AND status = 'aktif'
            AND tanggal_mulai <= CURDATE() AND tanggal_selesai >= CURDATE()
          `;
          const voucherResult = await connection.query(voucherSql, [voucher_code]);
          // Handle [rows, fields] format from connection.query()
          const vouchers = Array.isArray(voucherResult[0]) ? voucherResult[0] : voucherResult;

          if (vouchers && vouchers.length > 0) {
            const diskon = (totalHarga * vouchers[0].diskon_persen) / 100;
            totalHarga = totalHarga - diskon;
            console.log('[SERVICE] Voucher applied:', { diskon, totalAfterDiskon: totalHarga });
          }
        }

        // Create pesanan
        const createPesananSql = `
          INSERT INTO pesanan (user_id, langganan_id, tanggal_pesanan, tanggal_pengiriman, waktu_pengiriman, total_harga, status_pesanan, catatan)
          VALUES (?, ?, NOW(), ?, ?, ?, 'pending', ?)
        `;

        const pesananResult = await connection.query(createPesananSql, [
          userId,
          langganan_id || null,
          pesananData.tanggal_pengiriman || null,
          pesananData.waktu_pengiriman || null,
          totalHarga,
          catatan || null,
        ]);

        const pesananId = pesananResult?.insertId || pesananResult[0]?.insertId;
        console.log('[SERVICE] Pesanan inserted - ID:', pesananId, 'Total:', totalHarga);

        // Create detail pesanan
        for (const item of detailItems) {
          const detailSql = `
            INSERT INTO detail_pesanan (pesanan_id, menu_id, jumlah, subtotal)
            VALUES (?, ?, ?, ?)
          `;

          await connection.query(detailSql, [
            pesananId,
            item.menu_id,
            item.jumlah,
            item.subtotal,
          ]);
        }

        console.log('[SERVICE] Detail pesanan inserted');

        // Create invoice
        const jatuhTempo = addDaysToDate(new Date(), 1);
        const invoiceSql = `
          INSERT INTO invoice (user_id, pesanan_id, total_tagihan, jatuh_tempo, status)
          VALUES (?, ?, ?, ?, 'belum_bayar')
        `;

        await connection.query(invoiceSql, [userId, pesananId, totalHarga, jatuhTempo]);
        console.log('[SERVICE] Invoice created');

        // Record status history
        const historySql = `
          INSERT INTO riwayat_status_pesanan (pesanan_id, status_lama, status_baru)
          VALUES (?, NULL, 'pending')
        `;

        await connection.query(historySql, [pesananId]);
        console.log('[SERVICE] Status history recorded');

        await connection.commit();
        console.log('[SERVICE] createPesanan SUCCESS - pesanan_id:', pesananId);

        return this.getPesananById(pesananId);
      } catch (error) {
        await connection.rollback();
        console.error('[SERVICE] createPesanan ROLLBACK:', error.message);
        throw error;
      } finally {
        connection.release();
      }
    } catch (error) {
      console.error('[SERVICE] createPesanan ERROR:', error.message);
      throw error;
    }
  }

  // Update pesanan status (admin)
  static async updatePesananStatus(pesananId, newStatus) {
    try {
      console.log('[SERVICE] updatePesananStatus called:', { pesananId, newStatus });
      
      // Get current pesanan
      const pesanan = await this.getPesananById(pesananId);
      const oldStatus = pesanan.status_pesanan;

      console.log('[SERVICE] Current status:', oldStatus, '-> New status:', newStatus);

      // Validate status
      const validStatuses = ['pending', 'dikonfirmasi', 'diproses', 'dibatalkan', 'dikirim', 'selesai'];

      if (!validStatuses.includes(newStatus)) {
        const error = new Error('Status tidak valid');
        error.statusCode = 400;
        throw error;
      }

      const connection = await db.getConnection();

      try {
        await connection.beginTransaction();

        // Update pesanan
        const sql = `
          UPDATE pesanan
          SET status_pesanan = ?, updated_at = NOW()
          WHERE pesanan_id = ?
        `;

        await connection.query(sql, [newStatus, pesananId]);
        console.log('[SERVICE] DB updated - pesanan_id:', pesananId);

        // Record status history
        const historySql = `
          INSERT INTO riwayat_status_pesanan (pesanan_id, status_lama, status_baru)
          VALUES (?, ?, ?)
        `;

        await connection.query(historySql, [pesananId, oldStatus, newStatus]);
        console.log('[SERVICE] History recorded - pesanan_id:', pesananId);

        // If status dikonfirmasi, decrease menu stock
        if (newStatus === 'dikonfirmasi') {
          console.log('[SERVICE] Processing dikonfirmasi - reducing stock');
          
          const detailSql = 'SELECT * FROM detail_pesanan WHERE pesanan_id = ?';
          const detailResult = await connection.query(detailSql, [pesananId]);
          // Handle [rows, fields] format from connection.query()
          const details = Array.isArray(detailResult[0]) ? detailResult[0] : detailResult;

          for (const detail of details) {
            const updateStockSql = `
              UPDATE menu_harian
              SET stok = stok - ?
              WHERE menu_id = ? AND stok >= ?
            `;

            const result = await connection.query(updateStockSql, [
              detail.jumlah,
              detail.menu_id,
              detail.jumlah,
            ]);

            console.log('[SERVICE] Stock updated - menu_id:', detail.menu_id, 'qty:', detail.jumlah);

            if (result.affectedRows === 0) {
              throw new Error('Stok tidak cukup untuk update');
            }
          }
        }

        // If status selesai, allow rating
        if (newStatus === 'selesai') {
          // Mark can rate in application logic
        }

        await connection.commit();
        console.log('[SERVICE] updatePesananStatus SUCCESS - pesanan_id:', pesananId);

        return { message: 'Status pesanan berhasil diperbarui' };
      } catch (error) {
        await connection.rollback();
        console.error('[SERVICE] updatePesananStatus ROLLBACK:', error.message);
        throw error;
      } finally {
        connection.release();
      }
    } catch (error) {
      console.error('[SERVICE] updatePesananStatus ERROR:', error.message);
      throw error;
    }
  }

  // Cancel pesanan
  static async cancelPesanan(pesananId, userId) {
    try {
      const pesanan = await this.getPesananById(pesananId);

      // Check ownership
      if (pesanan.user_id !== userId) {
        const error = new Error('Akses ditolak');
        error.statusCode = 403;
        throw error;
      }

      // Only pending pesanan can be canceled
      if (pesanan.status_pesanan !== 'pending') {
        const error = new Error('Hanya pesanan dengan status pending yang dapat dibatalkan');
        error.statusCode = 400;
        throw error;
      }

      const result = await this.updatePesananStatus(pesananId, 'dibatalkan');

      return result;
    } catch (error) {
      throw error;
    }
  }

  // Get all pesanan (admin)
  static async getAllPesanan(page = 1, limit = 10, status = '', startDate = '', endDate = '') {
    try {
      console.log('[SERVICE] getAllPesanan called:', { page, limit, status });
      
      let whereConditions = [];
      let queryParams = [];

      if (status) {
        whereConditions.push('p.status_pesanan = ?');
        queryParams.push(status);
      }

      if (startDate) {
        whereConditions.push('DATE(p.tanggal_pesanan) >= ?');
        queryParams.push(startDate);
      }

      if (endDate) {
        whereConditions.push('DATE(p.tanggal_pesanan) <= ?');
        queryParams.push(endDate);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';
      const offset = (page - 1) * limit;

      // Get total
      const countSql = `SELECT COUNT(*) as total FROM pesanan p ${whereClause}`;
      const countResult = await db.query(countSql, queryParams);
      const total = countResult[0].total;

      console.log('[SERVICE] getAllPesanan - Total found:', total);

      // Get data (tanpa JSON_ARRAYAGG agar kompatibel dengan MariaDB lama)
      const sql = `
        SELECT 
          p.pesanan_id, p.pesanan_id as id, p.user_id, p.langganan_id, p.tanggal_pesanan, 
          p.tanggal_pengiriman, p.waktu_pengiriman, p.total_harga, p.total_harga as total, p.status_pesanan, p.catatan,
          u.nama_lengkap as nama, u.email, u.nomor_hp as phone, u.alamat as address
        FROM pesanan p
        JOIN users u ON p.user_id = u.user_id
        ${whereClause}
        ORDER BY p.tanggal_pesanan DESC
        LIMIT ? OFFSET ?
      `;

      const pesanan = await db.query(sql, [...queryParams, limit, offset]);

      // Ambil items untuk setiap pesanan secara terpisah
      const pesananWithItems = await Promise.all(
        pesanan.map(async (p) => {
          const itemsSql = `
            SELECT 
              dp.menu_id, dp.jumlah, dp.subtotal,
              m.nama_menu,
              COALESCE(k.nama_kategori, '') as kategori_menu,
              COALESCE(k.nama_kategori, '') as jenis_paket
            FROM detail_pesanan dp
            JOIN menu_harian m ON dp.menu_id = m.menu_id
            LEFT JOIN kategori k ON m.kategori_id = k.kategori_id
            WHERE dp.pesanan_id = ?
          `;
          const items = await db.query(itemsSql, [p.pesanan_id]);
          return { ...p, items: items || [] };
        })
      );

      console.log('[SERVICE] getAllPesanan - Returned:', pesananWithItems.length, 'items');
      
      return {
        data: pesananWithItems,
        pagination: createPagination(page, limit, total),
      };
    } catch (error) {
      console.error('[SERVICE] getAllPesanan ERROR:', error.message);
      throw error;
    }
  }

  // Get pesanan statistics
  static async getPesananStatistics() {
    try {
      const sql = `
        SELECT 
          COUNT(*) as total_pesanan,
          SUM(CASE WHEN status_pesanan = 'pending' THEN 1 ELSE 0 END) as pending_pesanan,
          SUM(CASE WHEN status_pesanan = 'dikonfirmasi' THEN 1 ELSE 0 END) as confirmed_pesanan,
          SUM(CASE WHEN status_pesanan = 'diproses' THEN 1 ELSE 0 END) as processing_pesanan,
          SUM(CASE WHEN status_pesanan = 'selesai' THEN 1 ELSE 0 END) as completed_pesanan,
          SUM(CASE WHEN status_pesanan = 'dibatalkan' THEN 1 ELSE 0 END) as canceled_pesanan,
          SUM(total_harga) as total_revenue
        FROM pesanan
      `;

      const result = await db.query(sql);

      return result[0];
    } catch (error) {
      throw error;
    }
  }
}

module.exports = PesananService;