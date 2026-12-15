# Backend Improvements - Phase 1

Dokumentasi improvements yang sudah diimplementasikan untuk production-grade backend.

## ✅ Yang Sudah Ditambah (Phase 1)

### 1. Winston Logging System ✅
**File**: `src/utils/logger.js`

Winston menggantikan console.log dengan structured logging yang profesional.

**Features**:
- ✅ Console output dengan warna (development)
- ✅ Daily rotating file logs (tidak unlimited)
- ✅ Separate error, combined, dan HTTP logs
- ✅ Exception & rejection handlers
- ✅ Automatic log rotation (maxSize, maxDays)
- ✅ Structured log format dengan timestamp

**Log Directories**:
```
logs/
├── error/           # Error logs only
├── combined/        # All logs
├── http/           # HTTP requests
├── exceptions/     # Unhandled exceptions
└── rejections/     # Unhandled rejections
```

**Usage di Code**:
```javascript
// Import logger
const { logger } = require('./utils/logger');

// Use in code
logger.info('User logged in');
logger.error('Database connection failed');
logger.warn('Rate limit approaching');
logger.debug('Debug information');
logger.http('HTTP request logged');
```

**Log Rotation**:
- Error logs: 14 days
- Combined logs: 30 days
- HTTP logs: 7 days
- Max size per file: 20MB

---

### 2. Swagger Documentation ✅
**File**: `src/utils/swagger.js`

Auto-generate API documentation dari code dengan interactive UI.

**Features**:
- ✅ Interactive API testing UI
- ✅ Auto-generated dari JSDoc comments (siap untuk ditambah)
- ✅ Schema definitions untuk requests/responses
- ✅ JWT authentication scheme
- ✅ Multiple server support (dev, production)

**Access**:
```
http://localhost:3000/api/docs
```

**UI Capabilities**:
- Test API endpoints langsung dari browser
- Lihat request/response format
- Try out dengan sample data
- Download API spec (OpenAPI 3.0)

**Untuk menambah dokumentasi endpoint**:

Di route file, tambahkan JSDoc:
```javascript
/**
 * @swagger
 * /api/paket:
 *   get:
 *     summary: Get all pakets
 *     tags: [Paket]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *     responses:
 *       200:
 *         description: Success
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaginatedResponse'
 */
```

---

### 3. Joi Validation System ✅
**File**: `src/utils/validation.js`

Structured validation untuk semua input dengan consistent error messages.

**Features**:
- ✅ Schema-based validation
- ✅ Custom error messages (Bahasa Indonesia)
- ✅ Consistent validation rules
- ✅ Validation middleware factory
- ✅ Input sanitization (stripUnknown)

**Pre-built Schemas**:
- authSchemas (register, login, refreshToken)
- userSchemas (updateProfile, createAddress, updateAddress)
- productSchemas (createPaket, updatePaket, createMenu, etc)
- orderSchemas (createPesanan, updatePesananStatus)
- paymentSchemas (createPembayaran, verifyPembayaran)
- subscriptionSchemas (createLangganan)

**Usage di Routes**:
```javascript
const { validate, authSchemas } = require('../utils/validation');

router.post(
  '/register',
  validate(authSchemas.register),  // Add this middleware
  AuthController.register
);
```

**Validation Errors** (422):
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "email harus berupa email yang valid"
    }
  ]
}
```

---

## 📋 Updated Files

| File | Changes |
|------|---------|
| `package.json` | Added: winston, winston-daily-rotate-file, swagger-jsdoc, swagger-ui-express, joi |
| `src/app.js` | Integrated Winston logger, Swagger UI, improved startup logging |
| `src/utils/logger.js` | NEW - Winston configuration |
| `src/utils/swagger.js` | NEW - Swagger/OpenAPI configuration |
| `src/utils/validation.js` | NEW - Joi validation schemas |

---

## 🚀 Instalasi Dependencies

```bash
npm install

# atau jika sudah ada node_modules:
npm install winston winston-daily-rotate-file swagger-jsdoc swagger-ui-express joi
```

---

## 📊 Logging Levels

Winston menggunakan levels:
```
0 - error     (Critical errors)
1 - warn      (Warnings)
2 - info      (Information)
3 - http      (HTTP requests)
4 - debug     (Debug info)
```

File logs akan mencakup semua level sesuai minimal level yang set.

---

## 🔍 Monitoring Production

### Check Error Logs
```bash
# Lihat latest errors
tail -f logs/error/error-YYYY-MM-DD.log

# Count errors hari ini
grep "ERROR" logs/error/error-$(date +%Y-%m-%d).log | wc -l
```

### Search Across Logs
```bash
# Find specific user activity
grep "user_id=123" logs/combined/combined-*.log

# Find failed logins
grep "Login failed" logs/combined/combined-*.log
```

---

## ✨ Benefits

| Improvement | Benefit |
|-------------|---------|
| Winston Logging | Production-grade monitoring, easier debugging |
| Swagger Docs | Frontend integration smooth, interactive testing |
| Joi Validation | Consistent validation, better error messages |

---

## 📝 Next Steps

### Phase 2 (Recommended):
- [ ] Add Prisma ORM migration
- [ ] Add Jest testing setup
- [ ] Enhance existing routes dengan Swagger JSDoc

### Phase 3:
- [ ] API rate limiting per user
- [ ] Caching layer (Redis)
- [ ] Database query optimization

---

## 🔧 Quick Commands

### Development
```bash
npm run dev
# Check logs:
tail -f logs/combined/combined-*.log
```

### Swagger Access
```
http://localhost:3000/api/docs
```

### View Logs
```bash
# All logs
tail logs/combined/combined-$(date +%Y-%m-%d).log

# Errors only
tail logs/error/error-$(date +%Y-%m-%d).log

# HTTP requests
tail logs/http/http-$(date +%Y-%m-%d).log
```

---

## 📌 Important Notes

1. **Swagger**: Currently has basic setup. Add JSDoc to each route untuk full documentation.
2. **Logging**: Automatically rotates daily. Old logs di-delete sesuai config (7-30 hari).
3. **Validation**: Already integrated ke validation helper, tinggal replace di routes.
4. **Error Handling**: Winston auto-catch unhandled exceptions & rejections.

---

**Status**: ✅ Phase 1 Complete
**Next Focus**: Add Prisma ORM atau Jest Testing?
