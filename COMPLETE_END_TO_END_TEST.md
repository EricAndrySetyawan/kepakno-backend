# Complete End-to-End Testing Guide

## Overview
This guide walks through the complete pesanan flow with comprehensive logging at each step.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│ USER CHECKOUT (checkout_page.dart)                              │
│ ✓ Comprehensive logging added                                   │
└────────────────────┬────────────────────────────────────────────┘
                     │ POST /api/pesanan
                     │ (item with menu_id, jumlah)
                     ↓
┌─────────────────────────────────────────────────────────────────┐
│ BACKEND CONTROLLER (pesananController.js)                        │
│ ✓ Logs: [PESANAN] CREATE REQUEST                               │
│ ✓ Logs: [PESANAN] CREATE SUCCESS - ID: {pesananId}             │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────────────┐
│ BACKEND SERVICE (pesananService.js)                              │
│ ✓ Logs: [SERVICE] createPesanan called                          │
│ ✓ Logs: [SERVICE] Item calculated                              │
│ ✓ Logs: [SERVICE] Total harga before voucher                    │
│ ✓ Logs: [SERVICE] Pesanan inserted - ID: {pesananId}           │
│ ✓ Logs: [SERVICE] Transaction committed                         │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     ↓
        ┌────────────────────────────┐
        │ DATABASE: pesanan created  │
        │ DATABASE: detail_pesanan   │
        │ DATABASE: invoice created  │
        │ DATABASE: riwayat recorded │
        └────────────────────────────┘
```

## Step 1: Test User Checkout

### Prerequisites
- Backend running: `npm run dev` (port 3001)
- Flutter running: `flutter run -d chrome` (should open localhost)
- User logged in with valid credentials

### Checkout Process

1. **User navigates to checkout page**
2. **User clicks order button**
3. **Check browser console for logs:**

```
[CHECKOUT] Starting pesanan creation...
[CHECKOUT] URL: http://localhost:3001/api/pesanan
[CHECKOUT] Authorization header present: true
[CHECKOUT] Request body: {"alamat_pengiriman_id": 1, "items": [...]}
[CHECKOUT] Response status: 201
[CHECKOUT] Pesanan creation SUCCESS
```

### Check Backend Terminal for Logs:

```
[PESANAN] CREATE REQUEST {
  userId: 2,
  body: { alamat_pengiriman_id: 1, items: [...] },
  timestamp: '2026-06-18T...'
}

[SERVICE] createPesanan called: { userId: 2, itemsCount: 1 }
[SERVICE] Validating items...
[SERVICE] Item calculated: { 
  menu_id: 1, 
  nama: 'Nasi Goreng', 
  harga: 20000, 
  jumlah: 2, 
  subtotal: 40000 
}
[SERVICE] Total harga before voucher: 40000
[SERVICE] Pesanan inserted - ID: 42
[SERVICE] Detail pesanan inserted
[SERVICE] Invoice created
[SERVICE] Status history recorded
[SERVICE] createPesanan SUCCESS - pesanan_id: 42

[PESANAN] CREATE SUCCESS - ID: 42
```

### Verify in Database

```sql
-- Terminal
mysql -u root catering_umkm -e "SELECT * FROM pesanan ORDER BY pesanan_id DESC LIMIT 1;"

-- Expected output:
-- pesanan_id=42, user_id=2, status_pesanan=pending, total_harga=40000
```

---

## Step 2: Test Admin List View

### Admin navigates to admin panel
1. Login as admin
2. Click "Admin" button
3. **Check browser console:**

```
[DEBUG] Fetching orders from: http://localhost:3001/api/pesanan/admin/all?page=1&limit=10
[DEBUG] Response status: 200
```

### Check Backend Terminal:

```
[CONTROLLER] getAllPesanan: { page: 1, limit: 10, status: '' }
[SERVICE] getAllPesanan called: { page: 1, limit: 10, status: '' }
[SERVICE] getAllPesanan - Total found: 5
[SERVICE] getAllPesanan - Returned: 5 items
[CONTROLLER] getAllPesanan SUCCESS - returned 5 items
```

### Verify UI

- Admin list should show the newly created pesanan
- Status should show "Baru" (which is display name for 'pending')
- Total harga should be correct (40000 = 20000 × 2)

---

## Step 3: Test Admin Confirm (Update Status)

### Admin clicks "Konfirmasi" button on a pesanan

1. **Check browser console:**

```
[DEBUG] Updating status. Order: 42, New Status: Dikonfirmasi
[DEBUG] Update URL: http://localhost:3001/api/pesanan/admin/42/status
[DEBUG] Response status: 200
```

### Check Backend Terminal:

```
[PESANAN] UPDATE STATUS REQUEST { pesananId: 42, newStatus: 'dikonfirmasi' }
[SERVICE] updatePesananStatus called: { pesananId: 42, newStatus: 'dikonfirmasi' }
[SERVICE] Current status: pending -> New status: dikonfirmasi
[SERVICE] DB updated - pesanan_id: 42
[SERVICE] History recorded - pesanan_id: 42
[SERVICE] Processing dikonfirmasi - reducing stock
[SERVICE] Stock updated - menu_id: 1, qty: 2
[SERVICE] updatePesananStatus SUCCESS - pesanan_id: 42

[PESANAN] UPDATE STATUS SUCCESS - ID: 42
```

### Verify in Database

```sql
mysql -u root catering_umkm -e "SELECT status_pesanan FROM pesanan WHERE pesanan_id = 42;"
-- Expected: dikonfirmasi

mysql -u root catering_umkm -e "SELECT * FROM riwayat_status_pesanan WHERE pesanan_id = 42;"
-- Expected: Two records - pending→dikonfirmasi
```

---

## Step 4: Test User Dashboard Auto-Update

### Setup
1. Keep user dashboard open (riwayat pemesanan tab)
2. Have admin panel open in another window
3. Watch for automatic updates without page refresh

### Admin confirms order (from Step 3)

### Check User Dashboard
- **Expected behavior:** Within 3 seconds, status should change from "Baru" to "Dikonfirmasi"
- **No manual refresh needed**
- **Polling interval:** Every 3 seconds

### Check Flutter Console:

```
[DEBUG] Fetching orders from: http://localhost:3001/api/pesanan?page=1&limit=10
[DEBUG] Response status: 200
```

This should repeat every 3 seconds showing the polling.

---

## Complete Log Trace Example

### Scenario: User orders 2x Nasi Goreng (Rp 20,000 each), Admin confirms

### 1. Checkout Request (Frontend)

```
[CHECKOUT] Starting pesanan creation...
[CHECKOUT] URL: http://localhost:3001/api/pesanan
[CHECKOUT] Authorization header present: true
```

### 2. Backend Processing

```
[PESANAN] CREATE REQUEST { userId: 2, itemsCount: 1 }
[SERVICE] createPesanan called: { userId: 2, itemsCount: 1 }
[SERVICE] Item calculated: { menu_id: 1, nama: 'Nasi Goreng', harga: 20000, jumlah: 2, subtotal: 40000 }
[SERVICE] Total harga before voucher: 40000
[SERVICE] Pesanan inserted - ID: 42
```

### 3. Response & UI

```
[PESANAN] CREATE SUCCESS - ID: 42
[CHECKOUT] Response status: 201
[CHECKOUT] Pesanan creation SUCCESS
```

User is redirected to home page ✓

### 4. Admin Checks List

```
[CONTROLLER] getAllPesanan: { page: 1, limit: 10, status: '' }
[SERVICE] getAllPesanan - Total found: 1
[SERVICE] getAllPesanan - Returned: 1 items
```

Admin sees pesanan in list with status "Baru" ✓

### 5. Admin Confirms

```
[PESANAN] UPDATE STATUS REQUEST { pesananId: 42, newStatus: 'dikonfirmasi' }
[SERVICE] updatePesananStatus called: { pesananId: 42, newStatus: 'dikonfirmasi' }
[SERVICE] Processing dikonfirmasi - reducing stock
```

Stock decreases, status history recorded ✓

### 6. User Dashboard Updates

```
[Polling every 3 seconds]
[DEBUG] Fetching orders from: http://localhost:3001/api/pesanan?page=1&limit=10
[DEBUG] Response status: 200
```

Status automatically changes to "Dikonfirmasi" ✓

---

## Troubleshooting

### Issue: Port 3000 appearing in logs

**Solution:** 
```bash
flutter clean
flutter pub get
flutter run -d chrome
# Then hard refresh: Ctrl+Shift+R
```

### Issue: Admin list shows empty

**Check:**
1. Backend logs show `Total found: 0`?
2. Database has pesanan? `SELECT COUNT(*) FROM pesanan;`
3. User admin? Check `role` field in users table

### Issue: Confirm button gets 404

**Check:**
1. Backend logs show `Pesanan ID harus angka` error?
2. URL in frontend shows `/admin/[ID]/status`? (not `/[ID]/status`)
3. Routes order: admin routes must come BEFORE /:id routes ✓

### Issue: Stock not decreasing

**Check:**
1. Backend logs show `Processing dikonfirmasi`?
2. If missing: Status might not be 'dikonfirmasi' exactly
3. Database: `SELECT stok FROM menu_harian WHERE menu_id = 1;`

### Issue: Dashboard not auto-updating

**Check:**
1. Frontend logs show polling requests every 3 seconds?
2. Response status 200?
3. `Timer.periodic` still active? (check if disposed)

---

## Key Verification Points

✅ **Checkout Response includes pesanan_id**
```json
{
  "success": true,
  "data": {
    "pesanan_id": 42,
    "total_harga": 40000,
    "status_pesanan": "pending"
  }
}
```

✅ **Admin List returns array of pesanan**
```json
{
  "success": true,
  "data": [
    {
      "id": 42,
      "pesanan_id": 42,
      "nama": "John Doe",
      "total_harga": 40000,
      "status_pesanan": "pending"
    }
  ]
}
```

✅ **Update Status Response succeeds**
```json
{
  "success": true,
  "message": "Status pesanan berhasil diperbarui"
}
```

✅ **Get List shows updated status**
```json
{
  "success": true,
  "data": [
    {
      "id": 42,
      "status_pesanan": "dikonfirmasi"
    }
  ]
}
```

---

## Testing Commands

### Quick Test Database State
```bash
# Check last pesanan
mysql -u root catering_umkm -e "SELECT pesanan_id, user_id, status_pesanan, total_harga FROM pesanan ORDER BY pesanan_id DESC LIMIT 3;"

# Check detail pesanan
mysql -u root catering_umkm -e "SELECT * FROM detail_pesanan WHERE pesanan_id = 42;"

# Check stock after confirm
mysql -u root catering_umkm -e "SELECT menu_id, nama_menu, stok FROM menu_harian WHERE menu_id = 1;"

# Check status history
mysql -u root catering_umkm -e "SELECT * FROM riwayat_status_pesanan WHERE pesanan_id = 42;"
```

### View Backend Logs in Real Time
```bash
# Terminal 1: Running backend will show all [SERVICE], [PESANAN], [CONTROLLER] logs
# Check the npm run dev output continuously
```

---

## Next Steps

1. ✅ Backend running with logging
2. ✅ Frontend has debug output
3. 📋 **USER ACTION:** Test checkout → admin confirm → dashboard auto-update
4. 📋 **USER ACTION:** Monitor logs for errors
5. 📋 **USER ACTION:** Report any anomalies

**When testing, keep:**
- Terminal with `npm run dev` visible (watch for logs)
- Browser DevTools Console open (watch for [CHECKOUT], [DEBUG] logs)
- Admin panel and user dashboard side-by-side if possible

Good luck! 🚀
