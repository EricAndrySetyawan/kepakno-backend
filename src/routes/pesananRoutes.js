const express = require('express');
const PesananController = require('../controllers/pesananController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const { validatePesanan } = require('../helpers/validationHelper');
const logAdminAction = require('../middleware/logAdminAction');

const router = express.Router();

/**
 * @swagger
 * /pesanan:
 *   get:
 *     summary: Get user's orders
 *     tags: [Pesanan]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: User's orders
 *       401:
 *         description: Unauthorized
 */
router.get('/', authMiddleware, PesananController.getUserPesanan);

/**
 * @swagger
 * /pesanan:
 *   post:
 *     summary: Create new order
 *     tags: [Pesanan]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               items:
 *                 type: array
 *               catatan:
 *                 type: string
 *     responses:
 *       201:
 *         description: Order created
 */
router.post('/', authMiddleware, validatePesanan, PesananController.createPesanan);

/**
 * @swagger
 * /pesanan/admin/all:
 *   get:
 *     summary: Get all orders (Admin only)
 *     tags: [Pesanan]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: All orders
 *       403:
 *         description: Forbidden (admin only)
 */
router.get('/admin/all', authMiddleware, adminMiddleware, logAdminAction, PesananController.getAllPesanan);

/**
 * @swagger
 * /pesanan/admin/stats:
 *   get:
 *     summary: Get order statistics (Admin only)
 *     tags: [Pesanan]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Order statistics
 */
router.get('/admin/stats', authMiddleware, adminMiddleware, PesananController.getPesananStatistics);

/**
 * @swagger
 * /pesanan/admin/{id}/status:
 *   patch:
 *     summary: Update order status (Admin only)
 *     tags: [Pesanan]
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
 *               status_pesanan:
 *                 type: string
 *     responses:
 *       200:
 *         description: Status updated
 */
router.patch('/admin/:id/status', authMiddleware, adminMiddleware, logAdminAction, PesananController.updatePesananStatus);

/**
 * @swagger
 * /pesanan/{id}:
 *   get:
 *     summary: Get order details
 *     tags: [Pesanan]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Order details
 */
router.get('/:id', authMiddleware, PesananController.getPesananById);

/**
 * @swagger
 * /pesanan/{id}/cancel:
 *   patch:
 *     summary: Cancel order
 *     tags: [Pesanan]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Order cancelled
 */
router.patch('/:id/cancel', authMiddleware, PesananController.cancelPesanan);

module.exports = router;
