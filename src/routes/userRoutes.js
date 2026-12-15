const express = require('express');
const UserController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');
const { uploadProfile, handleMulterError } = require('../middleware/uploadMiddleware');
const { validateUpdateProfile, validateAlamatTambahan } = require('../helpers/validationHelper');

const router = express.Router();

// Semua route user memerlukan auth
router.use(authMiddleware);

/**
 * @swagger
 * /user/profile:
 *   get:
 *     summary: Get user profile
 *     tags: [User]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: User profile
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *       401:
 *         description: Unauthorized
 */
router.get('/profile', UserController.getProfile);

/**
 * @swagger
 * /user/profile:
 *   put:
 *     summary: Update user profile
 *     tags: [User]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               nama_lengkap:
 *                 type: string
 *               nomor_hp:
 *                 type: string
 *               foto_profil:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Profile updated
 *       422:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.put(
  '/profile',
  uploadProfile,
  handleMulterError,
  validateUpdateProfile,
  UserController.updateProfile
);

/**
 * @swagger
 * /user/alamat:
 *   get:
 *     summary: Get user addresses
 *     tags: [User]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of user addresses
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/AlamatTambahan'
 *       401:
 *         description: Unauthorized
 */
router.get('/alamat', UserController.getAddresses);

/**
 * @swagger
 * /user/alamat:
 *   post:
 *     summary: Create new address
 *     tags: [User]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - label_alamat
 *               - alamat_lengkap
 *               - kota
 *               - provinsi
 *               - kode_pos
 *             properties:
 *               label_alamat:
 *                 type: string
 *                 example: Rumah
 *               alamat_lengkap:
 *                 type: string
 *               kota:
 *                 type: string
 *               provinsi:
 *                 type: string
 *               kode_pos:
 *                 type: string
 *     responses:
 *       201:
 *         description: Address created
 *       422:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post('/alamat', validateAlamatTambahan, UserController.createAddress);

/**
 * @swagger
 * /user/alamat/{id}:
 *   put:
 *     summary: Update address
 *     tags: [User]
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
 *               label_alamat:
 *                 type: string
 *               alamat_lengkap:
 *                 type: string
 *               kota:
 *                 type: string
 *               provinsi:
 *                 type: string
 *               kode_pos:
 *                 type: string
 *     responses:
 *       200:
 *         description: Address updated
 *       404:
 *         description: Address not found
 *       401:
 *         description: Unauthorized
 */
router.put('/alamat/:id', validateAlamatTambahan, UserController.updateAddress);

/**
 * @swagger
 * /user/alamat/{id}:
 *   delete:
 *     summary: Delete address
 *     tags: [User]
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
 *         description: Address deleted
 *       404:
 *         description: Address not found
 *       401:
 *         description: Unauthorized
 */
router.delete('/alamat/:id', UserController.deleteAddress);

/**
 * @swagger
 * /user/alamat/{id}/default:
 *   patch:
 *     summary: Set default address
 *     tags: [User]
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
 *         description: Default address set
 *       404:
 *         description: Address not found
 *       401:
 *         description: Unauthorized
 */
router.patch('/alamat/:id/default', UserController.setDefaultAddress);

module.exports = router;
