# DEBUG PESANAN DETAIL - SOLUSI LENGKAP

## 🔍 MASALAH YANG DITEMUKAN

### Gejala
- User membuat pesanan → berhasil
- Data pesanan muncul di halaman Admin → Pesanan
- **Saat tombol Detail ditekan → seluruh data kosong (Customer, Telepon, Alamat, Total Pembayaran = Rp0)**
- Network tab menunjukkan request `/status` gagal

### Root Cause
**3 masalah ditemukan:**

#### 1. **Query getPesananById() tidak JOIN dengan users table**
**File:** `src/services/pesananService.js` - Method `getPesananById()`

**SEBELUM:**
```javascript
const sql = `
  SELECT 
    p.pesanan_id, p.user_id, p.langganan_id, p.tanggal_pesanan, 
    p.total_harga, p.status_pesanan, p.catatan, p.tanggal_pesanan
  FROM pesanan p
  WHERE p.pesanan_id = ?
`;
// Response hanya punya user_id (ID saja), bukan user details
```

**SESUDAH:**
```javascript
const sql = `
  SELECT 
    p.pesanan_id, p.user_id, p.langganan_id, p.tanggal_pesanan, 
    p.total_harga, p.status_pesanan, p.catatan,
    u.nama_lengkap, u.email, u.nomor_hp, u.alamat,  // NEW
    COUNT(dp.detail_id) as item_count
  FROM pesanan p
  LEFT JOIN users u ON p.user_id = u.user_id       // NEW JOIN
  LEFT JOIN detail_pesanan dp ON p.pesanan_id = dp.pesanan_id
  WHERE p.pesanan_id = ?
  GROUP BY p.pesanan_id
`;
// Response sekarang include user details + item_count
```

---

#### 2. **getAllPesanan() missing user fields**
**File:** `src/services/pesananService.js` - Method `getAllPesanan()`

**SEBELUM:**
```javascript
const sql = `
  SELECT 
    p.pesanan_id, p.user_id, p.langganan_id, p.tanggal_pesanan, 
    p.total_harga, p.status_pesanan, p.catatan, p.tanggal_pesanan,
    u.nama_lengkap, u.email,  // Missing nomor_hp & alamat
    COUNT(dp.detail_id) as item_count
  FROM pesanan p
  JOIN users u ON p.user_id = u.user_id
  ...
`;
```

**SESUDAH:**
```javascript
const sql = `
  SELECT 
    p.pesanan_id, p.user_id, p.langganan_id, p.tanggal_pesanan, 
    p.total_harga, p.status_pesanan, p.catatan,
    u.nama_lengkap, u.email, u.nomor_hp, u.alamat,  // ALL user fields added
    COUNT(dp.detail_id) as item_count
  FROM pesanan p
  JOIN users u ON p.user_id = u.user_id
  ...
`;
```

---

#### 3. **Express Route Ordering Issue** ⚠️
**File:** `src/routes/pesananRoutes.js`

**MASALAH:**
```javascript
// WRONG order:
router.get('/:id', authMiddleware, PesananController.getPesananById);      // Line 73
// ...later...
router.get('/admin/all', authMiddleware, adminMiddleware, ...);             // Line 105
```

Ketika frontend memanggil `/admin/all`, Express akan:
1. Match ke route `/:id` dengan `id='admin'`
2. Call `getPesananById('admin')` → ERROR 404
3. Tidak pernah sampai ke route `/admin/all` ✗

**SOLUSI: Reorder routes - specific routes harus SEBELUM generic routes**

```javascript
// CORRECT order:
router.post('/', authMiddleware, validatePesanan, ...);                    // POST /

// Admin routes FIRST (specific)
router.get('/admin/all', authMiddleware, adminMiddleware, ...);            // Specific
router.get('/admin/stats', authMiddleware, adminMiddleware, ...);          // Specific
router.patch('/admin/:id/status', authMiddleware, adminMiddleware, ...);   // Specific

// User routes LAST (generic)
router.get('/:id', authMiddleware, PesananController.getPesananById);      // Generic /:id
router.patch('/:id/cancel', authMiddleware, ...);                          // Generic /:id
```

---

## ✅ FIX APPLIED

### Files Modified
1. **src/services/pesananService.js**
   - ✅ Fixed `getPesananById()` - added user fields JOIN
   - ✅ Fixed `getAllPesanan()` - added nomor_hp & alamat fields

2. **src/routes/pesananRoutes.js**
   - ✅ Reordered routes - admin routes BEFORE generic :id routes

### Database Check
```
✅ Data exists in database:
   • pesanan table: ✅ 3+ orders
   • detail_pesanan: ✅ Items linked correctly
   • invoice: ✅ Invoices created
   • users: ✅ Customer info present
```

---

## 📊 RESPONSE COMPARISON

### SEBELUM (❌ TIDAK ADA DATA)
```json
{
  "pesanan_id": 29,
  "user_id": 16,
  "status_pesanan": "pending",
  "total_harga": "8000.00",
  "tanggal_pesanan": "2026-06-17T17:00:00.000Z",
  // ❌ NO nama_lengkap
  // ❌ NO nomor_hp
  // ❌ NO alamat
  // ❌ NO email
  "details": []
}
```

### SESUDAH (✅ LENGKAP)
```json
{
  "pesanan_id": 29,
  "user_id": 16,
  "langganan_id": null,
  "tanggal_pesanan": "2026-06-17T17:00:00.000Z",
  "total_harga": "8000.00",
  "status_pesanan": "pending",
  "catatan": null,
  
  // ✅ USER INFO NOW INCLUDED
  "nama_lengkap": "mustofa",
  "email": "musrpl5@gmail.com",
  "nomor_hp": "0845678900",
  "alamat": "Jl. Kaligawe",
  "item_count": 1,
  
  // ✅ MENU DETAILS WITH IMAGES
  "details": [
    {
      "detail_id": 28,
      "pesanan_id": 29,
      "menu_id": 3,
      "jumlah": 1,
      "subtotal": "8000.00",
      "nama_menu": "Soto ayam",
      "harga_menu": "8000.00",
      "foto_menu": "uploads/menu/menu-1781790582655-9a941962-230c-411f-adcf-da430148cdfa.jpg"
    }
  ]
}
```

---

## 📱 FRONTEND MAPPING REQUIREMENT

### Flutter Admin Detail Pesanan Page

```dart
class PesananDetailResponse {
  final int pesananId;
  final String namaCustomer;        // from .nama_lengkap
  final String nomorHp;              // from .nomor_hp
  final String alamat;               // from .alamat
  final String email;                // from .email
  final double totalHarga;           // from .total_harga
  final String statusPesanan;        // from .status_pesanan
  final DateTime tanggalPesanan;     // from .tanggal_pesanan
  final int itemCount;               // from .item_count
  final List<MenuItem> items;        // from .details[]

  PesananDetailResponse.fromJson(Map json)
    : pesananId = json['pesanan_id'],
      namaCustomer = json['nama_lengkap'],      // ✅ Use this
      nomorHp = json['nomor_hp'],                // ✅ Use this
      alamat = json['alamat'],                   // ✅ Use this
      email = json['email'],
      totalHarga = double.parse(json['total_harga'].toString()),
      statusPesanan = json['status_pesanan'],
      tanggalPesanan = DateTime.parse(json['tanggal_pesanan']),
      itemCount = json['item_count'],
      items = (json['details'] as List)
          .map((item) => MenuItem.fromJson(item))
          .toList();
}

// Usage in Widget:
Center(
  child: Column(
    children: [
      Text('Customer: ${detail.namaCustomer}'),     // ✅ Now shows data
      Text('Telepon: ${detail.nomorHp}'),            // ✅ Now shows data
      Text('Alamat: ${detail.alamat}'),              // ✅ Now shows data
      Text('Total: Rp ${detail.totalHarga}'),        // ✅ Now shows data
      ListView(
        children: detail.items.map((item) => 
          ListTile(
            title: Text(item.namaMenu),
            subtitle: Text('Qty: ${item.jumlah}'),
            trailing: Text('Rp ${item.subtotal}'),
          )
        ).toList(),
      ),
    ],
  ),
)
```

---

## 🧪 VERIFICATION

### Run Tests
```bash
# Test 1: Check database has data
node debug-pesanan.js

# Test 2: Check service responses
node test-pesanan-endpoints.js

# Expected Output:
# ✅ pesanan_id, nama_lengkap, nomor_hp, alamat, total_harga, status_pesanan
# ✅ details array with menu items
# ✅ foto_menu for each item
```

### Test API Endpoints

**1. Get Admin Pesanan List:**
```bash
GET http://localhost:3001/api/pesanan/admin/all
Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": [
    {
      "pesanan_id": 29,
      "nama_lengkap": "mustofa",
      "nomor_hp": "0845678900",
      "alamat": "Jl. Kaligawe",
      "total_harga": "8000.00",
      "item_count": 1,
      ...
    }
  ]
}
```

**2. Get Pesanan Detail:**
```bash
GET http://localhost:3001/api/pesanan/29
Authorization: Bearer {token}

Response: (See SESUDAH example above)
```

**3. Update Status (TEST ROUTE ORDERING):**
```bash
PATCH http://localhost:3001/api/pesanan/admin/29/status
Authorization: Bearer {token}
Content-Type: application/json

Body: { "status_pesanan": "dikonfirmasi" }

Response:
{
  "success": true,
  "message": "Status pesanan berhasil diperbarui"
}
```

---

## 🚀 SUMMARY

| Issue | Root Cause | Solution |
|-------|-----------|----------|
| Customer name kosong | Query not JOINing users | Added LEFT JOIN users |
| Telepon kosong | Query missing nomor_hp field | Added u.nomor_hp to SELECT |
| Alamat kosong | Query missing alamat field | Added u.alamat to SELECT |
| /status endpoint 404 | Route ordering bug | Moved /admin/* routes BEFORE /:id |
| Image not showing | Missing foto_menu in JOIN | Already fixed, now includes in details |

---

## 📝 CHECKLIST

- ✅ Database query now joins users table
- ✅ Response includes: nama_lengkap, nomor_hp, alamat, email
- ✅ Response includes item_count & details array
- ✅ Routes ordered correctly: /admin/* → /:id
- ✅ All responses tested and working
- ⏳ Frontend needs mapping update to use correct field names
- ⏳ Test Admin Detail Pesanan page

---

**Status:** ✅ Backend FIXED - Ready for frontend testing
