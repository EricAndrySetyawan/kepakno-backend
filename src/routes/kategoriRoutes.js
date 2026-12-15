const express = require('express');
const { KategoriController } = require('../controllers/paketMenuKategoriController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const { validateKategori } = require('../helpers/validationHelper');
const logAdminAction = require('../middleware/logAdminAction');

const router = express.Router();

/**
 * @swagger
 * /kategori:
 *   get:
 *     summary: Get all menu categories
 *     tags: [Kategori]
 *     responses:
 *       200:
 *         description: List of categories
 */
router.get('/', KategoriController.getAllKategori);

/**
 * @swagger
 * /kategori/{id}:
 *   get:
 *     summary: Get category by ID
 *     tags: [Kategori]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Category details
 */
router.get('/:id', KategoriController.getKategoriById);

/**
 * @swagger
 * /kategori:
 *   post:
 *     summary: Create new category (Admin only)
 *     tags: [Kategori]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nama_kategori:
 *                 type: string
 *     responses:
 *       201:
 *         description: Category created
 */
router.post('/', authMiddleware, adminMiddleware, logAdminAction, validateKategori, KategoriController.createKategori);

/**
 * @swagger
 * /kategori/{id}:
 *   put:
 *     summary: Update category (Admin only)
 *     tags: [Kategori]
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
 *               nama_kategori:
 *                 type: string
 *     responses:
 *       200:
 *         description: Category updated
 */
router.put('/:id', authMiddleware, adminMiddleware, logAdminAction, validateKategori, KategoriController.updateKategori);

/**
 * @swagger
 * /kategori/{id}:
 *   delete:
 *     summary: Delete category (Admin only)
 *     tags: [Kategori]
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
 *         description: Category deleted
 */
router.delete('/:id', authMiddleware, adminMiddleware, logAdminAction, KategoriController.deleteKategori);

module.exports = router;
