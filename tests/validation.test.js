/**
 * Validation Helper Tests
 * Test input validation schemas and rules
 */

const { validate, authSchemas, userSchemas, productSchemas } = require('../src/utils/validation');

describe('Validation Helper', () => {
  describe('Auth Schemas', () => {
    test('should validate correct registration data', async () => {
      const data = {
        nama_lengkap: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
        nomor_hp: '081234567890',
        alamat: 'Jl. Example No. 1',
      };

      const { error, value } = authSchemas.register.validate(data);
      expect(error).toBeUndefined();
      expect(value).toEqual(data);
    });

    test('should reject invalid email format', async () => {
      const data = {
        nama_lengkap: 'John Doe',
        email: 'invalid-email',
        password: 'password123',
        nomor_hp: '081234567890',
        alamat: 'Jl. Example No. 1',
      };

      const { error } = authSchemas.register.validate(data);
      expect(error).toBeDefined();
      expect(error.details[0].type).toBe('string.email');
    });

    test('should reject password less than 6 characters', async () => {
      const data = {
        nama_lengkap: 'John Doe',
        email: 'john@example.com',
        password: 'short',
        nomor_hp: '081234567890',
        alamat: 'Jl. Example No. 1',
      };

      const { error } = authSchemas.register.validate(data);
      expect(error).toBeDefined();
      expect(error.details[0].type).toBe('string.min');
    });

    test('should reject invalid phone number format', async () => {
      const data = {
        nama_lengkap: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
        nomor_hp: '123456',
        alamat: 'Jl. Example No. 1',
      };

      const { error } = authSchemas.register.validate(data);
      expect(error).toBeDefined();
    });

    test('should validate login data', async () => {
      const data = {
        email: 'test@example.com',
        password: 'password123',
      };

      const { error, value } = authSchemas.login.validate(data);
      expect(error).toBeUndefined();
      expect(value).toEqual(data);
    });
  });

  describe('User Schemas', () => {
    test('should validate profile update data', async () => {
      const data = {
        nama_lengkap: 'Updated Name',
        nomor_hp: '081987654321',
      };

      const { error, value } = userSchemas.updateProfile.validate(data);
      expect(error).toBeUndefined();
      expect(value).toEqual(data);
    });

    test('should validate address creation', async () => {
      const data = {
        label: 'Rumah',
        alamat_lengkap: 'Jl. Merpati No. 42, Bandung',
        kota: 'Bandung',
        provinsi: 'Jawa Barat',
        kode_pos: '40123',
      };

      const { error, value } = userSchemas.createAddress.validate(data);
      expect(error).toBeUndefined();
      expect(value).toEqual(data);
    });

    test('should reject invalid postal code', async () => {
      const data = {
        label: 'Rumah',
        alamat_lengkap: 'Jl. Merpati No. 42, Bandung',
        kota: 'Bandung',
        provinsi: 'Jawa Barat',
        kode_pos: '401',
      };

      const { error } = userSchemas.createAddress.validate(data);
      expect(error).toBeDefined();
    });
  });

  describe('Product Schemas', () => {
    test('should validate paket creation', async () => {
      const data = {
        nama_paket: 'Paket Harian Premium',
        jenis_paket: 'harian',
        harga: 50000,
        deskripsi: 'Paket premium dengan menu pilihan',
      };

      const { error, value } = productSchemas.createPaket.validate(data);
      expect(error).toBeUndefined();
      expect(value).toEqual(data);
    });

    test('should reject invalid paket type', async () => {
      const data = {
        nama_paket: 'Paket Invalid',
        jenis_paket: 'invalid',
        harga: 50000,
      };

      const { error } = productSchemas.createPaket.validate(data);
      expect(error).toBeDefined();
    });

    test('should reject price less than minimum', async () => {
      const data = {
        nama_paket: 'Paket Cheap',
        jenis_paket: 'harian',
        harga: 500,
      };

      const { error } = productSchemas.createPaket.validate(data);
      expect(error).toBeDefined();
    });
  });
});
