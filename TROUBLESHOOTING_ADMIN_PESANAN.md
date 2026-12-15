# 🔍 TROUBLESHOOTING - Admin Pesanan Issues

## Problem Summary
1. Pesanan checkout tidak muncul di admin list
2. Saat admin dikonfirmasi, error: `ClientFailed to fetch, uri=http://localhost:3000/api/pesanan/admin/5/status`

##Solusi:

### Step 1: Verify Backend Running

```bash
cd backend_baru/backend
npm run dev
```

Pastikan output menunjukkan:
```
Server running on port 3001
```

### Step 2: Clear Flutter Cache & Restart

```bash
# Kill Flutter dev server (Ctrl+C)
# Then:
flutter clean
flutter pub get
flutter run -d chrome
```

### Step 3: Check Debug Logs

Buka browser console (F12) dan perhatikan debug output:

```
[DEBUG] Fetching orders from: http://localhost:3001/api/pesanan/admin/all?page=1&limit=10
[DEBUG] Response status: 200
[DEBUG] Updating status. Order: 5, New Status: diproses
[DEBUG] Update URL: http://localhost:3001/api/pesanan/admin/5/status
[DEBUG] Auth Header: Bearer [token]
```

**PENTING:** Jika URL menunjukkan port 3000, ada masalah dengan ApiConfig tidak di-load dengan benar.

### Step 4: Verify API Config

Pastikan file ini punya content BENAR:

**File:** `lib/services/api_config.dart`

```dart
class ApiConfig {
  static const String baseUrl = 'http://localhost:3001';  // ← PORT 3001!

  static const String login = '$baseUrl/api/auth/login';
  // ... etc
}
```

Jika berbeda, UPDATE FILE SEKARANG.

### Step 5: Backend CORS Check

**File:** `backend/src/app.js` (Line 74-81)

HARUS punya:
```javascript
const corsOptions = {
  origin: ['http://localhost:3000'],  // Frontend port
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};
```

### Step 6: Verify Database Has Pesanan

```bash
cd backend/src
node ../../check_pesanan.js
```

Output harus menunjukkan pesanan terbaru:
```
ID: 31, User: 16, Status: pending
ID: 30, User: 16, Status: diproses
```

Jika tidak ada pesanan, masalahnya di CHECKOUT, bukan admin.

### Step 7: Test Pesanan List Endpoint

Dari backend folder:

```bash
curl -X GET http://localhost:3001/api/pesanan/admin/all?page=1&limit=10 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Response harus punya pesanan list.

### Step 8: Test Status Update Endpoint

```bash
curl -X PATCH http://localhost:3001/api/pesanan/admin/5/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"status":"diproses"}'
```

Response harus:
```json
{
  "success": true,
  "message": "Status pesanan berhasil diperbarui"
}
```

---

## Debugging Checklist

- [ ] Backend running on port 3001
- [ ] Flutter restarted (flutter clean + flutter run)
- [ ] Browser console shows correct URLs (port 3001, not 3000)
- [ ] Pesanan exists in database
- [ ] GET /api/pesanan/admin/all returns pesanan
- [ ] PATCH /api/pesanan/admin/{id}/status works
- [ ] Auth header present
- [ ] CORS headers present in response
- [ ] Database status updated after PATCH

---

## Common Issues & Fixes

### Issue: Port 3000 in URL
**Solution:** Flutter hasn't reloaded new code
```
1. Stop Flutter (Ctrl+C)
2. flutter clean
3. flutter pub get
4. flutter run -d chrome
5. Hard refresh browser (Ctrl+Shift+R)
```

### Issue: "Token tidak valid" Error
**Solution:** Check auth header
1. Make sure user is logged in
2. Token exists in AppSession
3. Token format is "Bearer {token}"
4. Token not expired

### Issue: "Gagal memuat data pesanan"
**Solution:** Admin list endpoint not working
1. Check pesanan exists in database
2. Verify authentication
3. Check CORS configuration
4. Look at backend error logs: `npm run dev` output

### Issue: "Pesanan tidak ditemukan"
**Solution:** Check pesanan_id exists
1. Run `node check_pesanan.js`
2. Verify pesanan_id in request matches database
3. Check status transitions are valid

---

## File Locations

| File | Purpose |
|------|---------|
| `lib/services/api_config.dart` | API endpoint configuration |
| `lib/screen/admin_order_page.dart` | Admin pesanan list & update |
| `src/services/pesananService.js` | Backend pesanan logic |
| `src/routes/pesananRoutes.js` | Backend routes |
| `src/app.js` | CORS configuration |
| `check_pesanan.js` | Debug: check database pesanan |

---

## Next Steps After Fixing

1. ✅ Verify pesanan appears in admin list
2. ✅ Admin can click order details
3. ✅ Admin can confirm/update status
4. ✅ Status changes in database
5. ✅ User sees change in dashboard (3 sec polling)
6. ✅ No errors in console

---

## Still Having Issues?

Provide:
1. Browser console error (full message)
2. Backend log output (`npm run dev`)
3. URL shown in debug logs [DEBUG] message
4. Status of database pesanan (`node check_pesanan.js`)
5. Response of API endpoint test commands above
