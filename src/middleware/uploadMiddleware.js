const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

// Buat direktori upload jika belum ada
const uploadDirs = ['./uploads/profile', './uploads/payment', './uploads/banner'];
uploadDirs.forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Konfigurasi untuk profile photo
const profileStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './uploads/profile');
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const filename = `profile-${req.user.user_id}-${uuidv4()}${ext}`;
    cb(null, filename);
  },
});

// Konfigurasi untuk payment proof
const paymentStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './uploads/payment');
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const filename = `payment-${Date.now()}-${uuidv4()}${ext}`;
    cb(null, filename);
  },
});

// Konfigurasi untuk banner
const bannerStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './uploads/banner');
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const filename = `banner-${Date.now()}-${uuidv4()}${ext}`;
    cb(null, filename);
  },
});

// Filter file
const fileFilter = (req, file, cb) => {
  const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Format file tidak didukung. Gunakan JPEG, PNG, WebP, atau GIF'));
  }
};

const maxFileSize = parseInt(process.env.MAX_FILE_SIZE) || 5242880; // 5MB default

// Multer instances
const uploadProfile = multer({
  storage: profileStorage,
  fileFilter: fileFilter,
  limits: { fileSize: maxFileSize },
});

const uploadPayment = multer({
  storage: paymentStorage,
  fileFilter: fileFilter,
  limits: { fileSize: maxFileSize },
});

const uploadBanner = multer({
  storage: bannerStorage,
  fileFilter: fileFilter,
  limits: { fileSize: maxFileSize * 2 }, // Banner bisa lebih besar
});

// Error handling middleware untuk multer
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'FILE_TOO_LARGE') {
      return res.status(400).json({
        success: false,
        message: 'File terlalu besar',
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Terlalu banyak file',
      });
    }
  }

  if (err) {
    return res.status(400).json({
      success: false,
      message: err.message || 'Error upload file',
    });
  }

  next();
};

module.exports = {
  uploadProfile: uploadProfile.single('foto_profil'),
  uploadPayment: uploadPayment.single('bukti_pembayaran'),
  uploadBanner: uploadBanner.single('gambar_banner'),
  handleMulterError,
};
