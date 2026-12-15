const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { MenuController } = require('../controllers/paketMenuKategoriController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const { validateMenuHarian, validateUpdateMenu } = require('../helpers/validationHelper');
const logAdminAction = require('../middleware/logAdminAction');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../../uploads/menu');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const filename = `menu-${Date.now()}-${uuidv4()}${ext}`;
    cb(null, filename);
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    // Allow common image MIME types and some browsers send 'application/octet-stream'
    const allowedMimes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'application/octet-stream', // Fallback for some browsers
    ];
    
    // Also check file extension
    const ext = path.extname(file.originalname).toLowerCase();
    const allowedExts = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
    
    if (allowedMimes.includes(file.mimetype) || allowedExts.includes(ext)) {
      cb(null, true);
    } else {
      // Log for debugging
      console.error('File rejected - mimetype:', file.mimetype, 'ext:', ext);
      cb(new Error('Hanya file gambar yang diizinkan'), false);
    }
  },
});

const router = express.Router();

// Multer upload middleware yang handle error dengan baik
const handleUpload = (req, res, next) => {
  upload.single('foto_menu')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({
        success: false,
        message: 'Error upload file: ' + err.message,
      });
    } else if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }
    
    // Convert absolute path to relative path for storage
    // and normalize to forward slashes for URL compatibility
    if (req.file) {
      req.file.path = path.relative(path.join(__dirname, '../../'), req.file.path)
        .replace(/\\/g, '/');
      console.log('File uploaded successfully:', req.file.path);
    }
    
    next();
  });
};

/**
 * @swagger
 * /menu:
 *   get:
 *     summary: Get all daily menus
 *     tags: [Menu]
 *     parameters:
 *       - in: query
 *         name: tanggal
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of menus
 */
router.get('/', MenuController.getAllMenu);

/**
 * @swagger
 * /menu/stats:
 *   get:
 *     summary: Get menu statistics
 *     tags: [Menu]
 *     responses:
 *       200:
 *         description: Menu statistics
 */
router.get('/stats', MenuController.getMenuStatistics);

/**
 * @swagger
 * /menu/{id}:
 *   get:
 *     summary: Get menu by ID
 *     tags: [Menu]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Menu details
 */
router.get('/:id', MenuController.getMenuById);

/**
 * @swagger
 * /menu:
 *   post:
 *     summary: Create new menu (Admin only)
 *     tags: [Menu]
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
 *               kategori_id:
 *                 type: integer
 *               tanggal_menu:
 *                 type: string
 *                 format: date
 *               nama_menu:
 *                 type: string
 *               harga_menu:
 *                 type: number
 *     responses:
 *       201:
 *         description: Menu created
 */
router.post('/', authMiddleware, adminMiddleware, logAdminAction, handleUpload, validateMenuHarian, MenuController.createMenu);

/**
 * @swagger
 * /menu/{id}:
 *   put:
 *     summary: Update menu (Admin only)
 *     tags: [Menu]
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
 *     responses:
 *       200:
 *         description: Menu updated
 */
router.put('/:id', authMiddleware, adminMiddleware, logAdminAction, handleUpload, validateUpdateMenu, MenuController.updateMenu);

/**
 * @swagger
 * /menu/{id}:
 *   delete:
 *     summary: Delete menu (Admin only)
 *     tags: [Menu]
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
 *         description: Menu deleted
 */
router.delete('/:id', authMiddleware, adminMiddleware, logAdminAction, MenuController.deleteMenu);

module.exports = router;
