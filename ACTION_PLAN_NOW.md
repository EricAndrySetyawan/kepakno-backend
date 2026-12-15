# ACTION PLAN - Fix Admin Pesanan Flow

## Situasi Sekarang
- ✅ Pesanan BERHASIL dibuat di database (ID 31, 30, 29, etc - terverifikasi)
- ❌ Admin tidak melihat pesanan di list
- ❌ Update status error: port 3000 instead of 3001

---

## Root Cause Analysis

### Kemungkinan #1: Flutter Code Not Reloaded (90% likely)
- Changes sudah made ke ApiConfig dan admin_order_page.dart
- Tapi Flutter dev server mungkin belum hot-reload dengan benar
- Browser mungkin cache old code
- **Fix:** Full restart Flutter + clear browser cache

### Kemungkinan #2: Auth/CORS Issue (5% likely)  
- Admin page bisa load tapi pesanan list error
- Token expired atau tidak valid
- CORS blocking requests
- **Fix:** Check console error details

### Kemungkinan #3: Database Connection Issue (5% likely)
- Backend tidak read pesanan dari database
- **Fix:** Already verified - pesanan ada di database

---

## IMMEDIATE ACTIONS (Do These Now)

###  Action #1: Restart Backend

```bash
cd c:\Users\LENOVO\Downloads\backend_baru\backend
npm run dev
```

Expected output:
```
> npm run dev
nodemon index.js watching changes...
Server running on port 3001
✓ API is running
```

**IMPORTANT:** Backend MUST show "port 3001" ✓

---

### Action #2: Kill & Clean Flutter

**In Flutter terminal (or new terminal):**

```bash
# If Flutter running, press Ctrl+C to stop
# Then:

cd c:\Users\LENOVO\Downloads\kepakno-frontend-main\kepakno-frontend-main

flutter clean

flutter pub get

flutter run -d chrome
```

**Wait for output:**
```
Running "flutter pub get" in kepakno-frontend-main...
✓ Web app compiled successfully. Compiled 123 files to something.wasm (XXXms).
```

---

### Action #3: Open Browser DevTools

1. **Open Flutter app** (should be `http://localhost:4242` or similar)
2. **Press F12** to open Developer Tools
3. **Go to Console tab**
4. **Leave it open** while testing

---

### Action #4: Test Admin Pesanan

1. **Click Admin button** to go to admin panel
2. **Look in browser console** for debug output:

```
[DEBUG] Fetching orders from: http://localhost:3001/api/pesanan/admin/all?page=1&limit=10
[DEBUG] Response status: 200
```

**If you see port 3000 instead of 3001:**
- Close browser
- Stop Flutter (Ctrl+C)
- `flutter clean`
- `flutter run -d chrome`
- Hard refresh: **Ctrl+Shift+R**

---

### Action #5: Try to Confirm Order

1. **If pesanan list shows**, click one
2. **Click Konfirmasi button**
3. **Watch console** for:

```
[DEBUG] Updating status. Order: 5, New Status: diproses
[DEBUG] Update URL: http://localhost:3001/api/pesanan/admin/5/status
[DEBUG] Auth Header: Bearer eyJ...
[DEBUG] Update response status: 200
```

**If error appears, share full error message from console**

---

## AFTER EACH ACTION

| Action | Check | Expected Result |
|--------|-------|-----------------|
| Start Backend | Terminal output | "port 3001" |
| Clean Flutter | Terminal output | "compiled successfully" |
| Load Admin page | Browser console | No red errors |
| View pesanan list | Browser console | URL shows :3001 |
| Click Konfirmasi | Browser console | Response status 200 |

---

## IF STILL STUCK

Share with me:

1. **Backend terminal output** (full log from `npm run dev`)
2. **Browser console errors** (screenshot or copy-paste)
3. **Flutter run output** (when you run `flutter run -d chrome`)
4. **Debug messages** from console ([DEBUG] lines)
5. **Database check result** (run `node check_pesanan.js`)

Example format:
```
BACKEND LOG:
Server running on port 3001
...

BROWSER CONSOLE:
[DEBUG] Fetching orders from: http://localhost:????
Error: ...

DATABASE CHECK:
ID: 31, Status: pending
```

---

## Prevention for Future

1. Always **restart backend** after code changes
2. Always **flutter clean** after major changes
3. Always **Ctrl+Shift+R** hard refresh browser
4. Monitor **browser console** for errors
5. Don't assume old debug messages - refresh often

---

## Timeline

- **5 minutes:** Restart everything
- **5 minutes:** Check browser console  
- **5 minutes:** Verify URLs correct
- **5 minutes:** Try again
- **~20 minutes total** to diagnose and fix

**Start now! 👇**
