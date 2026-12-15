const { validationResult, body, param, query } = require('express-validator');

// Middleware untuk menghandle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Validasi data gagal',
      errors: errors.array().map((err) => ({
        field: err.param,
        message: err.msg,
      })),
    });
  }
  next();
};

// Auth validations
const validateRegister = [
  body('nama_lengkap')
    .trim()
    .notEmpty()
    .withMessage('Nama lengkap harus diisi')
    .isLength({ min: 3 })
    .withMessage('Nama minimal 3 karakter'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Email tidak valid')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password minimal 6 karakter'),
  body('nomor_hp')
    .optional()
    .trim()
    .matches(/^(\+62|0)[0-9]{9,12}$/)
    .withMessage('Nomor HP tidak valid'),
  handleValidationErrors,
];

const validateLogin = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Email tidak valid')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password harus diisi'),
  handleValidationErrors,
];

// User validations
const validateUpdateProfile = [
  body('nama_lengkap')
    .optional()
    .trim()
    .isLength({ min: 3 })
    .withMessage('Nama minimal 3 karakter'),
  body('nomor_hp')
    .optional()
    .trim()
    .matches(/^(\+62|0)[0-9]{9,12}$/)
    .withMessage('Nomor HP tidak valid'),
  body('alamat')
    .optional()
    .trim(),
  handleValidationErrors,
];

const validateAlamatTambahan = [
  body('label_alamat')
    .trim()
    .notEmpty()
    .withMessage('Label alamat harus diisi'),
  body('alamat')
    .trim()
    .notEmpty()
    .withMessage('Alamat harus diisi'),
  body('catatan')
    .optional()
    .trim(),
  handleValidationErrors,
];

// Paket validations
const validatePaketCatering = [
  body('nama_paket')
    .trim()
    .notEmpty()
    .withMessage('Nama paket harus diisi'),
  body('jenis_paket')
    .isIn(['harian', 'mingguan', 'bulanan'])
    .withMessage('Jenis paket tidak valid'),
  body('harga')
    .isFloat({ min: 0 })
    .withMessage('Harga harus angka positif'),
  body('deskripsi')
    .optional()
    .trim(),
  handleValidationErrors,
];

// Menu validations
const validateMenuHarian = [
  body('paket_id')
    .isInt({ min: 1 })
    .withMessage('Paket ID harus valid'),
  body('kategori_id')
    .isInt({ min: 1 })
    .withMessage('Kategori ID harus valid'),
  body('tanggal_menu')
    .isISO8601()
    .withMessage('Tanggal menu harus format ISO 8601'),
  body('nama_menu')
    .trim()
    .notEmpty()
    .withMessage('Nama menu harus diisi'),
  body('harga_menu')
    .isFloat({ min: 0 })
    .withMessage('Harga menu harus angka positif'),
  body('stok')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Stok harus angka positif'),
  handleValidationErrors,
];

// Validation untuk update menu (semua field optional)
const validateUpdateMenu = [
  body('paket_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Paket ID harus valid'),
  body('kategori_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Kategori ID harus valid'),
  body('tanggal_menu')
    .optional()
    .isISO8601()
    .withMessage('Tanggal menu harus format ISO 8601'),
  body('nama_menu')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Nama menu harus diisi'),
  body('deskripsi')
    .optional()
    .trim(),
  body('harga_menu')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Harga menu harus angka positif'),
  body('stok')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Stok harus angka positif'),
  handleValidationErrors,
];

// Kategori validations
const validateKategori = [
  body('nama_kategori')
    .trim()
    .notEmpty()
    .withMessage('Nama kategori harus diisi'),
  handleValidationErrors,
];

// Langganan validations
const validateLangganan = [
  body('paket_id')
    .isInt({ min: 1 })
    .withMessage('Paket ID harus valid'),
  body('tanggal_mulai')
    .isISO8601()
    .withMessage('Tanggal mulai harus format ISO 8601'),
  body('tanggal_selesai')
    .isISO8601()
    .withMessage('Tanggal selesai harus format ISO 8601'),
  handleValidationErrors,
];

// Pesanan validations
const validatePesanan = [
  body('langganan_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Langganan ID harus valid'),
  body('items')
    .isArray({ min: 1 })
    .withMessage('Items minimal 1 item'),
  body('items.*.menu_id')
    .isInt({ min: 1 })
    .withMessage('Menu ID harus valid'),
  body('items.*.jumlah')
    .isInt({ min: 1 })
    .withMessage('Jumlah harus minimal 1'),
  handleValidationErrors,
];

// Pembayaran validations
const validatePembayaran = [
  body('metode_pembayaran')
    .isIn(['transfer', 'cash', 'e-wallet'])
    .withMessage('Metode pembayaran tidak valid'),
  body('jumlah')
    .isFloat({ min: 0 })
    .withMessage('Jumlah harus angka positif'),
  handleValidationErrors,
];

// Rating validations
const validateRating = [
  body('nilai')
    .isInt({ min: 1, max: 5 })
    .withMessage('Nilai rating harus 1-5'),
  body('ulasan')
    .optional()
    .trim(),
  handleValidationErrors,
];

// Refund validations
const validateRefund = [
  body('alasan_refund')
    .trim()
    .notEmpty()
    .withMessage('Alasan refund harus diisi'),
  handleValidationErrors,
];

// Voucher validations
const validateVoucher = [
  body('kode_voucher')
    .trim()
    .notEmpty()
    .withMessage('Kode voucher harus diisi')
    .isLength({ min: 3 })
    .withMessage('Kode voucher minimal 3 karakter'),
  body('diskon_persen')
    .isFloat({ min: 0.01, max: 100 })
    .withMessage('Diskon persen harus 0.01-100'),
  body('tanggal_mulai')
    .isISO8601()
    .withMessage('Tanggal mulai harus format ISO 8601'),
  body('tanggal_selesai')
    .isISO8601()
    .withMessage('Tanggal selesai harus format ISO 8601'),
  handleValidationErrors,
];

// Promo Banner validations
const validatePromoBanner = [
  body('judul')
    .trim()
    .notEmpty()
    .withMessage('Judul harus diisi'),
  body('deskripsi')
    .optional()
    .trim(),
  body('tanggal_mulai')
    .isISO8601()
    .withMessage('Tanggal mulai harus format ISO 8601'),
  body('tanggal_selesai')
    .isISO8601()
    .withMessage('Tanggal selesai harus format ISO 8601'),
  handleValidationErrors,
];

module.exports = {
  handleValidationErrors,
  validateRegister,
  validateLogin,
  validateUpdateProfile,
  validateAlamatTambahan,
  validatePaketCatering,
  validateMenuHarian,
  validateUpdateMenu,
  validateKategori,
  validateLangganan,
  validatePesanan,
  validatePembayaran,
  validateRating,
  validateRefund,
  validateVoucher,
  validatePromoBanner,
};
