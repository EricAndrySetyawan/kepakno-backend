const db = require('../config/db');
const { createPagination } = require('../helpers/tokenHelper');

class PembayaranService {
  // Get pembayaran by pesanan
  static async getPembayaranByPesanan(pesananId) {
    try {
      const sql = `
        SELECT 
          pb.pembayaran_id, pb.pesanan_id, pb.invoice_id, pb.metode_pembayaran,
          pb.tanggal_pembayaran, pb.jumlah, pb.bukti_pembayaran, pb.status_pembayaran,
          pb.created_at, pb.updated_at
        FROM pembayaran pb
        WHERE pb.pesanan_id = ?
        ORDER BY pb.created_at DESC
      `;

      return await db.query(sql, [pesananId]);
    } catch (error) {
      throw error;
    }
  }

  // Get pembayaran by ID
  static async getPembayaranById(pembayaranId) {
    try {
      const sql = `
        SELECT 
          pb.pembayaran_id, pb.pesanan_id, pb.invoice_id, pb.metode_pembayaran,
          pb.tanggal_pembayaran, pb.jumlah, pb.bukti_pembayaran, pb.status_pembayaran,
          pb.created_at, pb.updated_at
        FROM pembayaran pb
        WHERE pb.pembayaran_id = ?
      `;

      const pembayaran = await db.query(sql, [pembayaranId]);

      if (pembayaran.length === 0) {
        const error = new Error('Pembayaran tidak ditemukan');
        error.statusCode = 404;
        throw error;
      }

      return pembayaran[0];
    } catch (error) {
      throw error;
    }
  }

  // Create pembayaran (upload bukti)
  static async createPembayaran(pesananId, userId, pembayaranData) {
    try {
      const { metode_pembayaran, jumlah, bukti_pembayaran } = pembayaranData;

      // Get pesanan
      const pesananSql = 'SELECT * FROM pesanan WHERE pesanan_id = ? AND user_id = ?';
      const pesanans = await db.query(pesananSql, [pesananId, userId]);

      if (pesanans.length === 0) {
        const error = new Error('Pesanan tidak ditemukan');
        error.statusCode = 404;
        throw error;
      }

      const pesanan = pesanans[0];

      // Get invoice
      const invoiceSql = 'SELECT * FROM invoice WHERE pesanan_id = ?';
      const invoices = await db.query(invoiceSql, [pesananId]);

      if (invoices.length === 0) {
        const error = new Error('Invoice tidak ditemukan');
        error.statusCode = 404;
        throw error;
      }

      const invoice = invoices[0];

      // Validate amount
      if (metode_pembayaran !== 'e-wallet' && jumlah > invoice.total_tagihan) {
      const error = new Error('Jumlah pembayaran tidak boleh melebihi tagihan');
      error.statusCode = 400;
      throw error;
}

      // Handle E-wallet Dummy (instant approval for demo)
      if (metode_pembayaran === 'e-wallet') {
        const connection = await db.getConnection();
        try {
          await connection.beginTransaction();

          // Insert pembayaran status menunggu verifikasi (jangan langsung lunas)
          const sql = `
            INSERT INTO pembayaran 
            (pesanan_id, metode_pembayaran, jumlah, bukti_pembayaran, status_pembayaran, tanggal_pembayaran)
            VALUES (?, ?, ?, ?, 'menunggu_verifikasi', NOW())
          `;
          const [result] = await connection.query(sql, [
            pesananId, metode_pembayaran, jumlah, null
          ]);

          // Jangan ubah status pesanan - tunggu admin verifikasi
          // Pesanan tetap status "pending"

          await connection.commit();
          return this.getPembayaranById(result.insertId);

        } catch (error) {
          await connection.rollback();
          throw error;
        } finally {
          connection.release();
        }
      }

      if (metode_pembayaran === 'saldo_aplikasi') {
      const connection = await db.getConnection();
      try {
        await connection.beginTransaction();

        // Cek saldo
        const [saldoResult] = await connection.query(
          'SELECT * FROM saldo_aplikasi WHERE user_id = ? FOR UPDATE',
          [userId]
        );

        if (saldoResult.length === 0 || saldoResult[0].saldo < jumlah) {
          const error = new Error('Saldo Aplikasi kamu kurang');
          error.statusCode = 400;
          throw error;
        }

        // Kurangi saldo
        await connection.query(
          'UPDATE saldo_aplikasi SET saldo = saldo - ? WHERE user_id = ?',
          [jumlah, userId]
        );

        // Insert pembayaran status menunggu verifikasi (jangan langsung lunas)
        const sql = `
          INSERT INTO pembayaran 
          (pesanan_id, metode_pembayaran, jumlah, bukti_pembayaran, status_pembayaran, tanggal_pembayaran)
          VALUES (?, ?, ?, ?, 'menunggu_verifikasi', NOW())
        `;
        const [result] = await connection.query(sql, [
          pesananId, metode_pembayaran, jumlah, null
        ]);

        // Jangan ubah status pesanan - tunggu admin verifikasi
        // Pesanan tetap status "pending"

        await connection.commit();
        return this.getPembayaranById(result.insertId);

      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    }

      // Create pembayaran
      const sql = `
        INSERT INTO pembayaran 
        (pesanan_id, metode_pembayaran, jumlah, bukti_pembayaran, status_pembayaran)
        VALUES (?, ?, ?, ?, 'menunggu_verifikasi')
      `;

      const result = await db.query(sql, [
        pesananId,
        metode_pembayaran,
        jumlah,
        bukti_pembayaran || null,
      ]);

      return this.getPembayaranById(result.insertId);
    } catch (error) {
      throw error;
    }
  }

  // Verify pembayaran (admin)
  static async verifyPembayaran(pembayaranId, approved) {
    try {
      const pembayaran = await this.getPembayaranById(pembayaranId);

      const connection = await db.getConnection();

      try {
        await connection.beginTransaction();

        if (approved) {
          // Get invoice
          const invoiceSql = 'SELECT * FROM invoice WHERE invoice_id = ?';
          const invoiceResult = await connection.query(invoiceSql, [pembayaran.invoice_id]);
          const invoices = Array.isArray(invoiceResult[0]) ? invoiceResult[0] : invoiceResult;

          if (!invoices || invoices.length === 0) {
            throw new Error('Invoice tidak ditemukan');
          }

          const invoice = invoices[0];

          // Update pembayaran status
          const updatePembayaranSql = `
            UPDATE pembayaran
            SET status_pembayaran = 'lunas', tanggal_pembayaran = NOW(), updated_at = NOW()
            WHERE pembayaran_id = ?
          `;

          await connection.query(updatePembayaranSql, [pembayaranId]);

          // Update invoice status
          const updateInvoiceSql = `
            UPDATE invoice
            SET status = 'lunas', updated_at = NOW()
            WHERE invoice_id = ?
          `;

          await connection.query(updateInvoiceSql, [invoice.invoice_id]);

          // Update pesanan status to dikonfirmasi if not yet
          const updatePesananSql = `
            UPDATE pesanan
            SET status_pesanan = 'dikonfirmasi', updated_at = NOW()
            WHERE pesanan_id = ? AND status_pesanan = 'pending'
          `;

          await connection.query(updatePesananSql, [pembayaran.pesanan_id]);
        } else {
          // Reject pembayaran
          const updatePembayaranSql = `
            UPDATE pembayaran
            SET status_pembayaran = 'gagal', updated_at = NOW()
            WHERE pembayaran_id = ?
          `;

          await connection.query(updatePembayaranSql, [pembayaranId]);
        }

        await connection.commit();

        return { message: approved ? 'Pembayaran berhasil diverifikasi' : 'Pembayaran ditolak' };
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

  // Get all pembayaran (admin)
  static async getAllPembayaran(page = 1, limit = 10, status = '', metode = '') {
    try {
      let whereConditions = [];
      let queryParams = [];

      if (status) {
        whereConditions.push('pb.status_pembayaran = ?');
        queryParams.push(status);
      }

      if (metode) {
        whereConditions.push('pb.metode_pembayaran = ?');
        queryParams.push(metode);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';
      const offset = (page - 1) * limit;

      // Get total
      const countSql = `SELECT COUNT(*) as total FROM pembayaran pb ${whereClause}`;
      const countResult = await db.query(countSql, queryParams);
      const total = countResult[0].total;

      // Get data
      const sql = `
        SELECT 
          pb.pembayaran_id, pb.pesanan_id, pb.invoice_id, pb.metode_pembayaran,
          pb.tanggal_pembayaran, pb.jumlah, pb.bukti_pembayaran, pb.status_pembayaran,
          pb.created_at, pb.updated_at,
          p.total_harga, u.nama_lengkap, u.email
        FROM pembayaran pb
        JOIN pesanan p ON pb.pesanan_id = p.pesanan_id
        JOIN users u ON p.user_id = u.user_id
        ${whereClause}
        ORDER BY pb.created_at DESC
        LIMIT ? OFFSET ?
      `;

      const pembayaran = await db.query(sql, [...queryParams, limit, offset]);

      return {
        data: pembayaran,
        pagination: createPagination(page, limit, total),
      };
    } catch (error) {
      throw error;
    }
  }

  // Get pembayaran statistics
  static async getPembayaranStatistics() {
    try {
      const sql = `
        SELECT 
          COUNT(*) as total_pembayaran,
          SUM(CASE WHEN status_pembayaran = 'belum_bayar' THEN 1 ELSE 0 END) as unpaid_pembayaran,
          SUM(CASE WHEN status_pembayaran = 'menunggu_verifikasi' THEN 1 ELSE 0 END) as pending_pembayaran,
          SUM(CASE WHEN status_pembayaran = 'lunas' THEN 1 ELSE 0 END) as paid_pembayaran,
          SUM(CASE WHEN status_pembayaran = 'gagal' THEN 1 ELSE 0 END) as failed_pembayaran,
          SUM(CASE WHEN status_pembayaran = 'lunas' THEN jumlah ELSE 0 END) as total_paid
        FROM pembayaran
      `;

      const result = await db.query(sql);

      return result[0];
    } catch (error) {
      throw error;
    }
  }
}

module.exports = PembayaranService;
