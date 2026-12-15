# ✅ PORT CONFIGURATION FIX - CLIENT FETCH ERROR

## Problem
```
ClientFailed to fetch, uri=http://localhost:3000/api/pesanan/admin/1/status
```

Frontend was trying to access **port 3000** (frontend port) instead of **port 3001** (backend port).

---

## Root Cause

**File:** `lib/screen/admin_order_page.dart` Line 229

**Bug:**
```dart
final url = Uri.parse(
  'http://localhost:3000/api/pesanan/admin/${order.id}/status',  // ← WRONG PORT!
);
```

Frontend had **hardcoded localhost:3000** instead of using the ApiConfig which has the correct port.

---

## Fix Applied

### Change #1: Use ApiConfig (Line 229)

**Before:**
```dart
final url = Uri.parse(
  'http://localhost:3000/api/pesanan/admin/${order.id}/status',
);
```

**After:**
```dart
final url = Uri.parse(
  api.ApiConfig.adminUpdatePesananStatus(order.id),
);
```

**Why:** ApiConfig has the correct URL: `http://localhost:3001/api/pesanan/admin/:id/status`

---

### Change #2: Add Authorization Header

**Before:**
```dart
final response = await http.patch(
  url,
  headers: {'Content-Type': 'application/json'},
  body: jsonEncode({'status_pesanan': 'dikonfirmasi'}),
);
```

**After:**
```dart
final response = await http.patch(
  url,
  headers: {
    'Content-Type': 'application/json',
    'Authorization': AppSession.authorizationHeader,
  },
  body: jsonEncode({'status': 'dikonfirmasi'}),
);
```

**Changes:**
- ✅ Added `'Authorization': AppSession.authorizationHeader` (required for admin endpoints)
- ✅ Changed `status_pesanan` → `status` (backend expects `status`)

---

## Verification

### Backend Status
- ✅ Running on port **3001**
- ✅ Health check endpoint responding
- ✅ Ready to accept requests

### API Config
- ✅ `ApiConfig.baseUrl = 'http://localhost:3001'` (correct)
- ✅ Method `adminUpdatePesananStatus(id)` returns proper URL

### Request Format
- ✅ Header: `Authorization: Bearer {token}`
- ✅ Body: `{ "status": "dikonfirmasi" }`
- ✅ Method: `PATCH`
- ✅ URL: `/api/pesanan/admin/:id/status`

---

## Expected Outcome

After hot reload in Flutter:

1. ✅ Admin clicks pesanan detail
2. ✅ Admin clicks "Konfirmasi" button
3. ✅ Request goes to `http://localhost:3001/api/pesanan/admin/1/status`
4. ✅ No more "ClientFailed to fetch" error
5. ✅ Status updates successfully
6. ✅ Response: `{ "success": true, "message": "Status pesanan berhasil diperbarui" }`

---

## Test Steps

### Step 1: Hot Reload Flutter
```bash
# In Flutter terminal
# Press 'R' for hot reload
# Or Ctrl+Shift+R for full restart
```

### Step 2: Go to Admin Pesanan Page
1. Login as admin
2. Navigate to Admin → Pesanan

### Step 3: Confirm an Order
1. Click on any order
2. Detail sheet should appear
3. Click "Konfirmasi" button
4. Should see success message (no error)

### Step 4: Verify in Network Tab
1. Open browser DevTools (F12)
2. Go to Network tab
3. Click "Konfirmasi" again
4. Check request:
   - **URL**: `http://localhost:3001/api/pesanan/admin/1/status` ✅
   - **Method**: `PATCH` ✅
   - **Status**: `200 OK` ✅

---

## Backend Already Ready

The backend endpoint is configured correctly:

**File:** `src/controllers/pesananController.js`
```javascript
static async updatePesananStatus(req, res, next) {
  const pesananId = parseInt(req.params.id);
  const { status } = req.body;
  // ... validation and processing
}
```

**Route:** `PATCH /api/pesanan/admin/:id/status`

---

## Files Changed

| File | Change | Impact |
|------|--------|--------|
| `admin_order_page.dart` Line 229-240 | Replaced hardcoded URL with ApiConfig | Correct port, proper authorization |

---

## Summary

- ❌ **Before**: Trying to reach frontend port (3000)
- ✅ **After**: Correctly reaches backend port (3001)
- ✅ **Authentication**: Added proper auth header
- ✅ **Request Body**: Using correct field names
- ✅ **Backend**: Ready and waiting

**Status:** ✅ Ready for testing - Hot reload and try admin pesanan confirm flow
