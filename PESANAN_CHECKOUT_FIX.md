# Pesanan Checkout Fix - June 18, 2026

## Issues Fixed

### Issue 1: Null `tanggal_pesanan`
**Symptom:** When creating pesanan after payment, `tanggal_pesanan` was null

**Root Cause:** INSERT statement didn't explicitly set the `tanggal_pesanan` field
```javascript
// BEFORE - Missing tanggal_pesanan
INSERT INTO pesanan (user_id, langganan_id, total_harga, status_pesanan, catatan)
VALUES (?, ?, ?, 'pending', ?)

// AFTER - Added tanggal_pesanan
INSERT INTO pesanan (user_id, langganan_id, tanggal_pesanan, total_harga, status_pesanan, catatan)
VALUES (?, ?, NOW(), ?, 'pending', ?)
```

**Impact:** Database table definition requires NOT NULL, causing invalid date storage

---

### Issue 2: Zero `total_harga` and `subtotal`
**Symptom:** 
- `total_harga`: "0.00" instead of actual calculated price
- `subtotal`: "0.00" for each menu item

**Root Cause:** Different return format between `db.query()` and `connection.query()`

```javascript
// db.query() returns: [row1, row2, ...]
// connection.query() returns: [[row1, row2, ...], fields]

// WRONG - result[0] is array when using connection.query()
const menus = await connection.query(sql, [menuId]);
const menu = menus[0]; // This becomes [row] not row!
console.log(menu.harga_menu); // undefined!

// CORRECT - Extract rows properly
const queryResult = await connection.query(sql, [menuId]);
const menus = Array.isArray(queryResult[0]) ? queryResult[0] : queryResult;
const menu = menus[0]; // Now this is the actual row object
console.log(menu.harga_menu); // "15000.00" ✅
```

**Impact:** All menu queries in transactions returned undefined properties, causing:
- Price calculations failed → 0.00 totals
- Stock checks failed
- Voucher discounts failed

---

## Code Changes

### File: `src/services/pesananService.js`

**Change 1: Fix menu query in `createPesanan()`**
```javascript
// In loop calculating items
const queryResult = await connection.query(menuSql, [menu_id]);
const menus = Array.isArray(queryResult[0]) ? queryResult[0] : queryResult;
```

**Change 2: Fix voucher query in `createPesanan()`**
```javascript
const voucherResult = await connection.query(voucherSql, [voucher_code]);
const vouchers = Array.isArray(voucherResult[0]) ? voucherResult[0] : voucherResult;
```

**Change 3: Fix detail query in `updatePesananStatus()`**
```javascript
const detailResult = await connection.query(detailSql, [pesananId]);
const details = Array.isArray(detailResult[0]) ? detailResult[0] : detailResult;
```

**Change 4: Add `tanggal_pesanan` to INSERT**
```javascript
INSERT INTO pesanan (user_id, langganan_id, tanggal_pesanan, total_harga, status_pesanan, catatan)
VALUES (?, ?, NOW(), ?, 'pending', ?)
```

---

## Database Cleanup

Fixed 20 existing pesanan with invalid dates:
```sql
UPDATE pesanan 
SET tanggal_pesanan = CAST(COALESCE(updated_at, NOW()) AS DATE)
WHERE tanggal_pesanan IS NULL OR tanggal_pesanan = '0000-00-00'
```

---

## Verification

Test pesanan creation with 2x Nasi Goreng (Rp 15.000 each):

**Result:**
```json
{
  "pesanan_id": 24,
  "user_id": 16,
  "tanggal_pesanan": "2026-06-17T17:00:00.000Z",
  "total_harga": "30000.00",
  "status_pesanan": "pending",
  "details": [
    {
      "menu_id": 1,
      "jumlah": 2,
      "subtotal": "30000.00",
      "nama_menu": "Nasi Goreng",
      "harga_menu": "15000.00"
    }
  ]
}
```

✅ All values correct!

---

## Key Learning

When using connection pooling with transactions (`connection.query()`), always handle the `[rows, fields]` format:

```javascript
// Universal pattern for connection queries
const result = await connection.query(sql, params);
const rows = Array.isArray(result[0]) ? result[0] : result;
```

This differs from standalone `db.query()` which returns rows directly.
