const express = require('express');
const AdminUserController = require('../controllers/adminUserController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const logAdminAction = require('../middleware/logAdminAction');

const router = express.Router();

// Semua route memerlukan auth dan admin role
router.use(authMiddleware, adminMiddleware, logAdminAction);

/**
 * @swagger
 * /admin-user:
 *   get:
 *     summary: Get all users (Admin only)
 *     tags: [Admin User]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of all users
 */
router.get('/', AdminUserController.getAllUsers);

/**
 * @swagger
 * /admin-user/stats:
 *   get:
 *     summary: Get user statistics (Admin only)
 *     tags: [Admin User]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: User statistics
 */
router.get('/stats', AdminUserController.getUserStatistics);

/**
 * @swagger
 * /admin-user/{id}:
 *   get:
 *     summary: Get user details (Admin only)
 *     tags: [Admin User]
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
 *         description: User details
 */
router.get('/:id', AdminUserController.getUserById);

/**
 * @swagger
 * /admin-user/{id}:
 *   put:
 *     summary: Update user (Admin only)
 *     tags: [Admin User]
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
 *               nama_lengkap:
 *                 type: string
 *               status:
 *                 type: string
 *     responses:
 *       200:
 *         description: User updated
 */
router.put('/:id', AdminUserController.updateUser);

/**
 * @swagger
 * /admin-user/{id}:
 *   delete:
 *     summary: Delete user (Admin only)
 *     tags: [Admin User]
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
 *         description: User deleted
 */
router.delete('/:id', AdminUserController.deleteUser);

/**
 * @swagger
 * /admin-user/{id}/restore:
 *   patch:
 *     summary: Restore deleted user (Admin only)
 *     tags: [Admin User]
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
 *         description: User restored
 */
router.patch('/:id/restore', AdminUserController.restoreUser);

/**
 * @swagger
 * /admin-user/{id}/reset-password:
 *   patch:
 *     summary: Reset user password (Admin only)
 *     tags: [Admin User]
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
 *         description: Password reset
 */
router.patch('/:id/reset-password', AdminUserController.resetUserPassword);

module.exports = router;
