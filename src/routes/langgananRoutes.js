const express = require('express');
const LanggananController = require('../controllers/langgananController');
const authMiddleware = require('../middleware/authMiddleware');
const { validateLangganan } = require('../helpers/validationHelper');

const router = express.Router();

// Semua route langganan memerlukan auth
router.use(authMiddleware);

/**
 * @swagger
 * /langganan:
 *   get:
 *     summary: Get user's subscriptions
 *     tags: [Langganan]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: User's subscriptions
 */
router.get('/', LanggananController.getUserLangganan);

/**
 * @swagger
 * /langganan/stats:
 *   get:
 *     summary: Get subscription statistics
 *     tags: [Langganan]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Subscription statistics
 */
router.get('/stats', LanggananController.getLanggananStatistics);

/**
 * @swagger
 * /langganan/{id}:
 *   get:
 *     summary: Get subscription details
 *     tags: [Langganan]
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
 *         description: Subscription details
 */
router.get('/:id', LanggananController.getLanggananById);

/**
 * @swagger
 * /langganan:
 *   post:
 *     summary: Create new subscription
 *     tags: [Langganan]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               paket_id:
 *                 type: integer
 *               tanggal_mulai:
 *                 type: string
 *                 format: date
 *               durasi:
 *                 type: string
 *     responses:
 *       201:
 *         description: Subscription created
 */
router.post('/', validateLangganan, LanggananController.createLangganan);

/**
 * @swagger
 * /langganan/{id}/pause:
 *   post:
 *     summary: Pause subscription
 *     tags: [Langganan]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               tanggal_mulai_pause:
 *                 type: string
 *                 format: date
 *               tanggal_selesai_pause:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: Subscription paused
 */
router.post('/:id/pause', LanggananController.pauseLangganan);

/**
 * @swagger
 * /langganan/{id}/resume:
 *   post:
 *     summary: Resume subscription
 *     tags: [Langganan]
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
 *         description: Subscription resumed
 */
router.post('/:id/resume', LanggananController.resumeLangganan);

/**
 * @swagger
 * /langganan/{id}/cancel:
 *   post:
 *     summary: Cancel subscription
 *     tags: [Langganan]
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
 *         description: Subscription cancelled
 */
router.post('/:id/cancel', LanggananController.cancelLangganan);

/**
 * @swagger
 * /langganan/{id}/renew:
 *   post:
 *     summary: Renew subscription
 *     tags: [Langganan]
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
 *               durasi:
 *                 type: string
 *     responses:
 *       200:
 *         description: Subscription renewed
 */
router.post('/:id/renew', LanggananController.renewLangganan);

module.exports = router;
