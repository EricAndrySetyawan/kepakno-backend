# 🐛 PESANAN FLOW - COMPLETE BUG ANALYSIS & FIX

## Problems Found

### ❌ Bug #1: Status Update Hardcoded (CRITICAL)
**File:** `admin_order_page.dart` Line 238

**Current Code:**
```dart
Future<void> _updateOrderStatus(_OrderData order, String status) async {
  // ...
  body: jsonEncode({'status': 'dikonfirmasi'}),  // ← HARDCODED!
  // Ignores the `status` parameter completely
}
```

**Problem:**
- Method receives `status` parameter (e.g., 'Diproses', 'Selesai')
- But always sends 'dikonfirmasi' to backend
- Status changes to anything other than 'dikonfirmasi' are ignored

**Example Flow:**
```
1. Admin clicks "Confirm" → status = 'Diproses'
2. But request sends: {'status': 'dikonfirmasi'}
3. Backend receives 'dikonfirmasi' (not 'diproses')
4. Status validation fails or wrong status set
```

---

### ❌ Bug #2: Display Status vs API Status Mismatch  
**Files:** `admin_order_page.dart` Line 203-208

**Frontend UI uses:**
- 'Diproses' (capitalized, display text)
- 'Selesai' (capitalized, display text)

**Backend expects:**
- 'diproses' (lowercase, database value)
- 'selesai' (lowercase, database value)

**Current Code:**
```dart
setState(() {
  order.status = 'Diproses';  // ← UI status (capitalized)
  _activeFilter = 'Diproses';
});

await _updateOrderStatus(order, 'Diproses');  // ← Sends capitalized to method
```

**Backend Validation:**
```javascript
const validStatuses = ['pending', 'dikonfirmasi', 'diproses', 'dibatalkan', 'dikirim', 'selesai'];
// Backend rejects 'Diproses' (capital D) - expects 'diproses'
```

---

### ❌ Bug #3: No User Pesanan Refresh After Admin Status Update
**File:** `dashboard_page.dart` - no auto-refetch on status changes

**Current Flow:**
```
1. User sees: Status = 'Baru'
2. Admin updates: Status = 'Diproses'
3. User still sees: Status = 'Baru' (no refresh)
```

**Issue:** 
- User page doesn't know when admin updates status
- Needs polling OR websocket OR manual refresh
- Currently: Manual refresh only (pull-to-refresh)

---

### ❌ Bug #4: Status Constants Inconsistency
**Mapping Issue:**

Backend Database Values:
```
pending, dikonfirmasi, diproses, dibatalkan, dikirim, selesai
```

Frontend Display Values:
```
Baru, Dikonfirmasi, Diproses, Dikirim, Selesai
```

**Mismatch:**
- Backend: 'pending' → Frontend should show: 'Baru'
- But mapping shows: 'pending', 'baru' → 'Baru'
- Issue: Backend never sends 'baru', always 'pending'

---

## ✅ FIX PLAN

### Fix #1: Use Status Parameter (CRITICAL)
**File:** `admin_order_page.dart` Line 238

**Before:**
```dart
Future<void> _updateOrderStatus(_OrderData order, String status) async {
  // ...
  body: jsonEncode({'status': 'dikonfirmasi'}),
}
```

**After:**
```dart
Future<void> _updateOrderStatus(_OrderData order, String status) async {
  // Convert display status to API status
  final apiStatus = _statusToApiValue(status);
  
  final response = await http.patch(
    url,
    headers: { ... },
    body: jsonEncode({'status': apiStatus}),  // ← Use parameter
  );
}

// Helper function
String _statusToApiValue(String displayStatus) {
  switch (displayStatus) {
    case 'Baru': return 'pending';
    case 'Dikonfirmasi': return 'dikonfirmasi';
    case 'Diproses': return 'diproses';
    case 'Dikirim': return 'dikirim';
    case 'Selesai': return 'selesai';
    default: return displayStatus.toLowerCase();
  }
}
```

---

### Fix #2: Add Auto-Refetch After Status Update
**File:** `admin_order_page.dart` Line 210-214

**Before:**
```dart
try {
  await _updateOrderStatus(order, 'Diproses');
  // ...
  _refreshOrders();  // Exists but only on success
} catch (e) {
  // ...
}
```

**After:**
```dart
try {
  await _updateOrderStatus(order, 'Diproses');
  
  if (!mounted) return;
  ScaffoldMessenger.of(context).showSnackBar(
    SnackBar(content: Text('Pesanan ${order.invoice} dikonfirmasi')),
  );
  
  // Refresh admin list
  _refreshOrders();
  
  // Small delay to ensure server updated
  await Future.delayed(const Duration(milliseconds: 500));
  
} catch (e) {
  // ...
}
```

---

### Fix #3: Add Polling for User Pesanan Page
**File:** `dashboard_page.dart` - Add periodic refresh

**Add:**
```dart
class DashboardPage extends StatefulWidget {
  @override
  State<DashboardPage> createState() => _DashboardPageState();
}

class _DashboardPageState extends State<DashboardPage> {
  Timer? _pollTimer;
  
  @override
  void initState() {
    super.initState();
    _startPolling();
  }
  
  void _startPolling() {
    // Refresh user pesanan every 3 seconds
    _pollTimer = Timer.periodic(Duration(seconds: 3), (_) {
      if (mounted) {
        _refreshOrders();
      }
    });
  }
  
  @override
  void dispose() {
    _pollTimer?.cancel();
    super.dispose();
  }
  
  // Rest of code...
}
```

---

### Fix #4: Standardize Status Values
**File:** Create constants file

**Create:** `lib/constants/status_constants.dart`

```dart
class StatusConstants {
  // API/Database values (lowercase)
  static const String API_PENDING = 'pending';
  static const String API_DIKONFIRMASI = 'dikonfirmasi';
  static const String API_DIPROSES = 'diproses';
  static const String API_DIKIRIM = 'dikirim';
  static const String API_SELESAI = 'selesai';
  
  // Display values (for UI)
  static const String DISPLAY_BARU = 'Baru';
  static const String DISPLAY_DIKONFIRMASI = 'Dikonfirmasi';
  static const String DISPLAY_DIPROSES = 'Diproses';
  static const String DISPLAY_DIKIRIM = 'Dikirim';
  static const String DISPLAY_SELESAI = 'Selesai';
  
  // Mapping functions
  static String displayToApi(String display) {
    switch (display) {
      case DISPLAY_BARU: return API_PENDING;
      case DISPLAY_DIKONFIRMASI: return API_DIKONFIRMASI;
      case DISPLAY_DIPROSES: return API_DIPROSES;
      case DISPLAY_DIKIRIM: return API_DIKIRIM;
      case DISPLAY_SELESAI: return API_SELESAI;
      default: return display.toLowerCase();
    }
  }
}
```

---

## 📊 Complete Status Mapping

| API Value | Display Value | Backend DB | Frontend UI |
|-----------|---------------|------------|------------|
| `pending` | Baru | pesanan_id=1, status='pending' | Shows: "Baru" |
| `dikonfirmasi` | Dikonfirmasi | pesanan_id=1, status='dikonfirmasi' | Shows: "Dikonfirmasi" |
| `diproses` | Diproses | pesanan_id=1, status='diproses' | Shows: "Diproses" |
| `dikirim` | Dikirim | pesanan_id=1, status='dikirim' | Shows: "Dikirim" |
| `selesai` | Selesai | pesanan_id=1, status='selesai' | Shows: "Selesai" |

---

## 🔄 Complete End-to-End Flow

### Step 1: Checkout
```
User chooses menu → Clicks "Bayar"
│
├─→ POST /api/pesanan
├─→ Backend creates: pesanan_id=31, status='pending'
└─→ Frontend gets pesanan_id=31, navigates to home
```

### Step 2: Admin Views Pesanan
```
Admin goes to: Admin → Pesanan
│
├─→ GET /api/pesanan/admin/all
├─→ Backend returns: [{ pesanan_id: 31, status: 'pending' }]
├─→ Frontend maps: 'pending' → 'Baru'
└─→ Admin sees: Order #31 with status "Baru"
```

### Step 3: Admin Confirms (FIXED)
```
Admin clicks "Konfirmasi" button
│
├─→ status parameter = 'Diproses'
├─→ Convert to API value: 'diproses'
├─→ PATCH /api/pesanan/admin/31/status
├─→ Body: {'status': 'diproses'}
├─→ Backend updates: status='diproses'
├─→ Backend returns: {success: true}
├─→ Frontend: _refreshOrders()
└─→ Admin sees: Order #31 now in "Diproses" tab
```

### Step 4: User Sees Update (FIXED with polling)
```
User's Dashboard page (runs polling every 3 seconds)
│
├─→ GET /api/pesanan/user/:userId
├─→ Backend returns: [{pesanan_id: 31, status: 'diproses'}]
├─→ Frontend maps: 'diproses' → 'Diproses'
└─→ User sees: Status changed from "Baru" → "Diproses"
```

---

## 📋 Implementation Checklist

- [ ] Fix hardcoded status in `_updateOrderStatus()` 
- [ ] Add `_statusToApiValue()` converter function
- [ ] Ensure `_refreshOrders()` is called after update
- [ ] Add polling timer to user pesanan page
- [ ] Create status constants file for consistency
- [ ] Update _normalizeStatus() to handle all cases
- [ ] Test complete flow: checkout → admin confirm → user sees update
- [ ] Add error handling for network delays
- [ ] Test different status transitions (Baru → Diproses → Dikirim → Selesai)

---

## 🧪 Test Scenario

### Scenario: Complete Flow
1. **User:** Create order (pesanan_id=31)
2. **Admin:** Goes to Pesanan → Semua, sees order with status "Baru"
3. **Admin:** Clicks order, clicks "Konfirmasi" button
4. **Admin:** Order moves to "Diproses" tab
5. **User:** Sees on dashboard: Status changed to "Diproses"
6. **Admin:** Can update to "Dikirim", then "Selesai"
7. **User:** Sees all updates without manual refresh

---

## Expected Outcome After Fixes

✅ Status updates work end-to-end
✅ Admin UI reflects changes immediately  
✅ User UI reflects changes within 3 seconds
✅ No hardcoded values
✅ Consistent status mapping
✅ All transitions work (Baru → Dikonfirmasi → Diproses → Dikirim → Selesai)

