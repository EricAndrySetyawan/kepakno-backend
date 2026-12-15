const express = require('express');
const PembayaranController = require('../controllers/pembayaranController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const { uploadPayment, handleMulterError } = require('../middleware/uploadMiddleware');
const { validatePembayaran } = require('../helpers/validationHelper');
const logAdminAction = require('../middleware/logAdminAction');

const router = express.Router();

/**
 * @swagger
 * /pembayaran/{pesanan_id}:
 *   get:
 *     summary: Get payment for order
 *     tags: [Pembayaran]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: pesanan_id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Payment details
 *       404:
 *         description: Payment not found
 */
router.get('/:pesanan_id', authMiddleware, PembayaranController.getPembayaranByPesanan);

/**
 * @swagger
 * /pembayaran/{pesanan_id}:
 *   post:
 *     summary: Create payment
 *     tags: [Pembayaran]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: pesanan_id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               metode_pembayaran:
 *                 type: string
 *               jumlah:
 *                 type: number
 *               bukti_pembayaran:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Payment created
 */
router.post(
  '/:pesanan_id',
  authMiddleware,
  uploadPayment,
  handleMulterError,
  validatePembayaran,
  PembayaranController.createPembayaran
);

/**
 * @swagger
 * /pembayaran/admin/all:
 *   get:
 *     summary: Get all payments (Admin only)
 *     tags: [Pembayaran]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: All payments
 */
router.get('/admin/all', authMiddleware, adminMiddleware, PembayaranController.getAllPembayaran);

/**
 * @swagger
 * /pembayaran/admin/stats:
 *   get:
 *     summary: Get payment statistics (Admin only)
 *     tags: [Pembayaran]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Payment statistics
 */
router.get('/admin/stats', authMiddleware, adminMiddleware, PembayaranController.getPembayaranStatistics);

/**
 * @swagger
 * /pembayaran/admin/{id}/verifikasi:
 *   patch:
 *     summary: Verify payment (Admin only)
 *     tags: [Pembayaran]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status_pembayaran:
 *                 type: string
 *     responses:
 *       200:
 *         description: Payment verified
 */
router.patch(
  '/admin/:id/verifikasi',
  authMiddleware,
  adminMiddleware,
  logAdminAction,
  PembayaranController.verifyPembayaran
);

module.exports = router;
