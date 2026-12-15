# Fix: Menu Image Upload Issue

## Problem Description
Gambar menu tidak tersimpan saat admin menambah atau mengupdate menu di bagian admin.

## Root Causes
1. **Field `foto_menu` missing di Prisma Schema** - Kolom tidak didefinisikan di model
2. **Absolute path stored instead of relative** - Multer menyimpan path absolut bukan relative path
3. **Upload directory not explicitly created** - Directory `uploads/menu` mungkin tidak terbuat
4. **Controller logic issue** - Foto_menu di-set ke null saat tidak ada file

## Solutions Applied

### 1. Updated Prisma Schema
**File**: `prisma/schema.prisma`
- Added `fotoMenu` field to `MenuHarian` model:
```prisma
fotoMenu        String?   @map("foto_menu") @db.VarChar(500)
```

### 2. Created Database Migration
**File**: `migrations/003_add_foto_menu_column.sql`
- Adds `foto_menu` column to `menu_harian` table

### 3. Fixed Multer Configuration
**File**: `src/routes/menuRoutes.js`
- Ensures `uploads/menu` directory is created automatically
- Converts absolute paths to relative paths before storing
- Uses UUID for unique filenames
- Added proper error handling

### 4. Improved Controller Logic
**File**: `src/controllers/paketMenuKategoriController.js`
- `createMenu`: Only adds `foto_menu` if file is actually uploaded
- `updateMenu`: Only updates `foto_menu` if new file is provided (doesn't overwrite with null)

### 5. Static File Serving
**Already configured in**: `src/app.js`
- Images served at `/uploads/menu/*`

## Implementation Steps

### Step 1: Run the Migration
```bash
# Run the migration to add foto_menu column
npm run migrate
# OR manually execute in MySQL:
mysql -u root -p catering_umkm < migrations/003_add_foto_menu_column.sql
```

### Step 2: Generate Prisma Client
```bash
npx prisma generate
```

### Step 3: Restart Backend
```bash
npm run dev
```

## How to Test

### Using Postman/Thunder Client:

1. **Create Menu with Image**
   - Method: `POST`
   - URL: `http://localhost:3000/api/menu`
   - Headers:
     - `Authorization: Bearer {token}`
     - `Content-Type: multipart/form-data`
   - Body (form-data):
     - `paket_id`: 1
     - `kategori_id`: 1
     - `tanggal_menu`: 2024-06-18
     - `nama_menu`: Nasi Kuning
     - `harga_menu`: 25000
     - `stok`: 50
     - `deskripsi`: Menu sehat dan nikmat
     - `foto_menu`: (upload image file)

2. **Verify Image is Saved**
   - GET `/api/menu/{id}` should return the `foto_menu` path
   - Image should be accessible at `/uploads/menu/{filename}`

3. **Update Menu with New Image**
   - Method: `PUT`
   - URL: `http://localhost:3000/api/menu/{id}`
   - Upload new image with `foto_menu` field
   - Old image path should be replaced

## File Structure
```
uploads/
├── menu/
│   ├── menu-1718652345123-abc123.jpg
│   ├── menu-1718652467890-def456.png
│   └── ...
├── banner/
├── payment/
└── profile/
```

## Troubleshooting

### Images not saving?
1. Check `uploads/menu/` directory exists and has write permissions
2. Verify `foto_menu` column exists in `menu_harian` table
3. Check server logs for multer errors
4. Ensure relative path is stored (not absolute path)

### Images not displaying?
1. Check static middleware: `/uploads` should be configured
2. Verify correct path format in database
3. Test direct access: `http://localhost:3000/uploads/menu/filename.jpg`

### Multer errors?
- File too large: Check MAX_FILE_SIZE in .env (default 5MB)
- Invalid file type: Only JPEG, PNG, GIF, WebP allowed
- Permission denied: Check directory permissions

## Related Files Modified
- ✅ `src/routes/menuRoutes.js` - Fixed multer config
- ✅ `src/controllers/paketMenuKategoriController.js` - Fixed controller logic
- ✅ `prisma/schema.prisma` - Added foto_menu field
- ✅ `migrations/003_add_foto_menu_column.sql` - Database migration
- ✅ `src/app.js` - Already configured (no changes needed)
