const Joi = require('joi');

// Custom validation messages
const customMessages = {
  'string.empty': '{#label} tidak boleh kosong',
  'string.email': '{#label} harus berupa email yang valid',
  'string.min': '{#label} minimal {#limit} karakter',
  'string.max': '{#label} maksimal {#limit} karakter',
  'number.base': '{#label} harus berupa angka',
  'number.min': '{#label} minimal {#limit}',
  'any.required': '{#label} wajib diisi',
};

// Auth Schemas
const authSchemas = {
  register: Joi.object({
    nama_lengkap: Joi.string().required().min(3).max(255).messages(customMessages),
    email: Joi.string().email().required().messages(customMessages),
    password: Joi.string().required().min(6).max(255).messages(customMessages),
    nomor_hp: Joi.string()
      .required()
      .pattern(/^(0|62)[0-9]{9,12}$/)
      .messages({
        ...customMessages,
        'string.pattern.base': 'Nomor HP harus dimulai dengan 0 atau 62 dan 10-13 digit',
      }),
    alamat: Joi.string().required().min(5).max(500).messages(customMessages),
  }),

  login: Joi.object({
    email: Joi.string().email().required().messages(customMessages),
    password: Joi.string().required().messages(customMessages),
  }),

  refreshToken: Joi.object({
    refreshToken: Joi.string().required().messages(customMessages),
  }),
};

// User Schemas
const userSchemas = {
  updateProfile: Joi.object({
    nama_lengkap: Joi.string().min(3).max(255).optional().messages(customMessages),
    nomor_hp: Joi.string()
      .pattern(/^(0|62)[0-9]{9,12}$/)
      .optional()
      .messages(customMessages),
    alamat: Joi.string().min(5).max(500).optional().messages(customMessages),
  }),

  createAddress: Joi.object({
    label: Joi.string().required().max(50).messages(customMessages),
    alamat_lengkap: Joi.string().required().min(5).max(500).messages(customMessages),
    kota: Joi.string().required().max(100).messages(customMessages),
    provinsi: Joi.string().required().max(100).messages(customMessages),
    kode_pos: Joi.string().required().pattern(/^[0-9]{5}$/).messages(customMessages),
    is_default: Joi.boolean().optional(),
  }),

  updateAddress: Joi.object({
    label: Joi.string().max(50).optional().messages(customMessages),
    alamat_lengkap: Joi.string().min(5).max(500).optional().messages(customMessages),
    kota: Joi.string().max(100).optional().messages(customMessages),
    provinsi: Joi.string().max(100).optional().messages(customMessages),
    kode_pos: Joi.string().pattern(/^[0-9]{5}$/).optional().messages(customMessages),
    is_default: Joi.boolean().optional(),
  }),
};

// Product Schemas
const productSchemas = {
  createPaket: Joi.object({
    nama_paket: Joi.string().required().min(3).max(255).messages(customMessages),
    jenis_paket: Joi.string()
      .required()
      .valid('harian', 'mingguan', 'bulanan')
      .messages(customMessages),
    harga: Joi.number().required().min(1000).messages(customMessages),
    deskripsi: Joi.string().optional().max(500).messages(customMessages),
  }),

  updatePaket: Joi.object({
    nama_paket: Joi.string().min(3).max(255).optional().messages(customMessages),
    jenis_paket: Joi.string().valid('harian', 'mingguan', 'bulanan').optional().messages(customMessages),
    harga: Joi.number().min(1000).optional().messages(customMessages),
    deskripsi: Joi.string().max(500).optional().messages(customMessages),
  }),

  createMenu: Joi.object({
    paket_id: Joi.number().required().messages(customMessages),
    kategori_id: Joi.number().required().messages(customMessages),
    tanggal_menu: Joi.date().required().messages(customMessages),
    nama_menu: Joi.string().required().min(3).max(255).messages(customMessages),
    deskripsi: Joi.string().optional().max(500).messages(customMessages),
    harga_menu: Joi.number().required().min(1000).messages(customMessages),
    stok: Joi.number().required().min(0).messages(customMessages),
  }),

  updateMenu: Joi.object({
    paket_id: Joi.number().optional().messages(customMessages),
    kategori_id: Joi.number().optional().messages(customMessages),
    tanggal_menu: Joi.date().optional().messages(customMessages),
    nama_menu: Joi.string().min(3).max(255).optional().messages(customMessages),
    deskripsi: Joi.string().max(500).optional().messages(customMessages),
    harga_menu: Joi.number().min(1000).optional().messages(customMessages),
    stok: Joi.number().min(0).optional().messages(customMessages),
  }),

  createKategori: Joi.object({
    nama_kategori: Joi.string().required().min(3).max(100).messages(customMessages),
  }),

  updateKategori: Joi.object({
    nama_kategori: Joi.string().min(3).max(100).optional().messages(customMessages),
  }),
};

// Order Schemas
const orderSchemas = {
  createPesanan: Joi.object({
    tanggal_pesanan: Joi.date().optional().messages(customMessages),
    items: Joi.array()
      .items(
        Joi.object({
          menu_id: Joi.number().required().messages(customMessages),
          jumlah: Joi.number().required().min(1).messages(customMessages),
        })
      )
      .min(1)
      .required()
      .messages(customMessages),
    kode_voucher: Joi.string().optional().messages(customMessages),
    catatan: Joi.string().optional().max(500).messages(customMessages),
  }),

  updatePesananStatus: Joi.object({
    status_pesanan: Joi.string()
      .required()
      .valid('pending', 'dikonfirmasi', 'diproses', 'siap_dikirim', 'dalam_pengiriman', 'diterima', 'dibatalkan')
      .messages(customMessages),
  }),
};

// Payment Schemas
const paymentSchemas = {
  createPembayaran: Joi.object({
    metode_pembayaran: Joi.string()
      .required()
      .valid('transfer_bank', 'e_wallet', 'cicilan')
      .messages(customMessages),
    jumlah: Joi.number().required().min(0).messages(customMessages),
  }),

  verifyPembayaran: Joi.object({
    approved: Joi.boolean().required().messages(customMessages),
  }),
};

// Subscription Schemas
const subscriptionSchemas = {
  createLangganan: Joi.object({
    paket_id: Joi.number().required().messages(customMessages),
    durasi: Joi.string()
      .required()
      .valid('harian', 'mingguan', 'bulanan')
      .messages(customMessages),
    tanggal_mulai: Joi.date().optional().messages(customMessages),
  }),
};

// Validation middleware factory
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));

      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: errors,
      });
    }

    req.validatedData = value;
    next();
  };
};

module.exports = {
  validate,
  authSchemas,
  userSchemas,
  productSchemas,
  orderSchemas,
  paymentSchemas,
  subscriptionSchemas,
};
