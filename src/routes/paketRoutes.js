const express = require('express');
const { PaketController } = require('../controllers/paketMenuKategoriController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const { validatePaketCatering } = require('../helpers/validationHelper');
const logAdminAction = require('../middleware/logAdminAction');

const router = express.Router();

/**
 * @swagger
 * /paket:
 *   get:
 *     summary: Get all catering packages
 *     tags: [Paket]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of all packages
 */
router.get('/', PaketController.getAllPakets);

/**
 * @swagger
 * /paket/stats:
 *   get:
 *     summary: Get package statistics
 *     tags: [Paket]
 *     responses:
 *       200:
 *         description: Package statistics
 */
router.get('/stats', PaketController.getPaketStatistics);

/**
 * @swagger
 * /paket/{id}:
 *   get:
 *     summary: Get package by ID
 *     tags: [Paket]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Package details
 *       404:
 *         description: Package not found
 */
router.get('/:id', PaketController.getPaketById);

/**
 * @swagger
 * /paket:
 *   post:
 *     summary: Create new package (Admin only)
 *     tags: [Paket]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nama_paket:
 *                 type: string
 *               jenis_paket:
 *                 type: string
 *                 enum: [harian, mingguan, bulanan]
 *               harga:
 *                 type: number
 *               deskripsi:
 *                 type: string
 *     responses:
 *       201:
 *         description: Package created
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (admin only)
 */
router.post('/', authMiddleware, adminMiddleware, logAdminAction, validatePaketCatering, PaketController.createPaket);

/**
 * @swagger
 * /paket/{id}:
 *   put:
 *     summary: Update package (Admin only)
 *     tags: [Paket]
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
 *               nama_paket:
 *                 type: string
 *               harga:
 *                 type: number
 *     responses:
 *       200:
 *         description: Package updated
 *       404:
 *         description: Package not found
 */
router.put('/:id', authMiddleware, adminMiddleware, logAdminAction, validatePaketCatering, PaketController.updatePaket);

/**
 * @swagger
 * /paket/{id}:
 *   delete:
 *     summary: Delete package (Admin only)
 *     tags: [Paket]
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
 *         description: Package deleted
 *       404:
 *         description: Package not found
 */
router.delete('/:id', authMiddleware, adminMiddleware, logAdminAction, PaketController.deletePaket);

module.exports = router;
