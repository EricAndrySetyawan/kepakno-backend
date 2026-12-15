const swaggerJsDoc = require('swagger-jsdoc');
require('dotenv').config();

const PORT = process.env.PORT || 3000;
const API_URL = process.env.API_URL || `http://localhost:${PORT}`;

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Catering UMKM REST API',
      version: '1.0.0',
      description: 'REST API Backend untuk Sistem Manajemen Catering UMKM',
      contact: {
        name: 'Development Team',
        email: 'support@catering-umkm.com',
      },
    },
    servers: [
      {
        url: `${API_URL}/api`,
        description: 'Development Server',
      },
      {
        url: 'https://api.catering-umkm.com/api',
        description: 'Production Server',
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT token untuk authenticated requests',
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            message: {
              type: 'string',
              example: 'Error description',
            },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: {
                    type: 'string',
                  },
                  message: {
                    type: 'string',
                  },
                },
              },
            },
          },
        },
        User: {
          type: 'object',
          properties: {
            user_id: {
              type: 'integer',
              example: 1,
            },
            nama_lengkap: {
              type: 'string',
              example: 'John Doe',
            },
            email: {
              type: 'string',
              example: 'john@example.com',
            },
            nomor_hp: {
              type: 'string',
              example: '081234567890',
            },
            role: {
              type: 'string',
              enum: ['admin', 'pelanggan', 'driver'],
              example: 'pelanggan',
            },
            alamat: {
              type: 'string',
              example: 'Jl. Contoh No. 123',
            },
            created_at: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Paket: {
          type: 'object',
          properties: {
            paket_id: {
              type: 'integer',
              example: 1,
            },
            nama_paket: {
              type: 'string',
              example: 'Paket Harian Premium',
            },
            jenis_paket: {
              type: 'string',
              enum: ['harian', 'mingguan', 'bulanan'],
            },
            harga: {
              type: 'number',
              example: 50000,
            },
            deskripsi: {
              type: 'string',
            },
          },
        },
        PaginatedResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            message: {
              type: 'string',
            },
            data: {
              type: 'array',
            },
            pagination: {
              type: 'object',
              properties: {
                page: {
                  type: 'integer',
                },
                limit: {
                  type: 'integer',
                },
                total: {
                  type: 'integer',
                },
                totalPages: {
                  type: 'integer',
                },
              },
            },
          },
        },
      },
    },
    security: [
      {
        BearerAuth: [],
      },
    ],
  },
  apis: ['./src/routes/*.js', './src/controllers/*.js'],
};

const swaggerSpec = swaggerJsDoc(options);

module.exports = swaggerSpec;
