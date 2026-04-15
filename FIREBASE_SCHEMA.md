# Firebase Database Schema & Architecture

## 1. Firestore Collection Structure (Recommended for this project)

### Collection: `/users`
```json
{
  "uid": "auth_uid_from_firebase",
  "email": "ayuni@pesantren.id",
  "name": "Ustadzah Ayuni Hafidzotul Millah",
  "role": "ustadzah",           // ustadzah | admin
  "kamarId": "kamar_ayuni_001", // FK reference
  "createdAt": 1713146400000,   // timestamp
  "isActive": true,
  "lastLogin": 1713146400000
}
```

### Collection: `/kamar`
```json
{
  "kamarId": "kamar_ayuni_001",
  "name": "Kamar Ayuni",
  "waliKamarId": "auth_uid_ayuni",        // FK to users
  "waliKamarName": "Ustadzah Ayuni",
  "totalSantri": 47,
  "createdAt": 1713146400000,
  "updatedAt": 1713146400000,
  "description": "Kamar untuk santri putri tingkat menengah"
}
```

### Collection: `/santri`
```json
{
  "santriId": "santri_ayuni_001",
  "name": "Fitri Rahmawati",
  "nomorUrut": 1,
  "kelas": "3A",
  "kamarId": "kamar_ayuni_001",  // FK reference
  "createdAt": 1713146400000,
  "updatedAt": 1713146400000,
  "status": "active"              // active | graduated | transferred
}
```

### Collection: `/attendance/{kamarId}/{date}/{santriId}`
```json
{
  "santriId": "santri_ayuni_001",
  "date": "2026-04-15",
  "activities": {
    "sholat": "V",        // V | - | α | S | TL
    "zebra": "V",
    "absensi": "V",
    "makan": "V",
    "iqro": "-",
    "tahfiz": "S",
    "tahsin": "V",
    "tajweed": "V"
  },
  "total": 6,             // count of "V"
  "notes": "Sakit pilek",  // optional notes
  "markedBy": "auth_uid_ayuni",
  "markedAt": 1713146400000
}
```

### Collection: `/weeklySummary/{kamarId}/{weekStartDate}`
```json
{
  "weekStartDate": "2026-04-14",  // Monday of week
  "weekEndDate": "2026-04-20",
  "kamarId": "kamar_ayuni_001",
  "summaryData": {
    "santri_ayuni_001": {
      "name": "Fitri Rahmawati",
      "totalDays": 7,
      "present": 6,
      "excused": 1,
      "absent": 0,
      "sick": 0,
      "late": 0,
      "attendancePercent": 85.71
    },
    "santri_ayuni_002": {
      "name": "Siti Nurhaliza",
      "totalDays": 7,
      "present": 7,
      "excused": 0,
      "absent": 0,
      "sick": 0,
      "late": 0,
      "attendancePercent": 100.0
    }
    // ... more santri
  },
  "generatedAt": 1713146400000,
  "generatedBy": "system"
}
```

### Collection: `/monthlySummary/{kamarId}/{month}`
```json
{
  "month": "2026-04",
  "kamarId": "kamar_ayuni_001",
  "totalDays": 30,
  "summaryData": {
    "santri_ayuni_001": {
      "name": "Fitri Rahmawati",
      "present": 28,
      "excused": 1,
      "absent": 1,
      "sick": 0,
      "late": 0,
      "attendancePercent": 93.33
    }
    // ... more santri
  },
  "generatedAt": 1713146400000
}
```

### Collection: `/auditLog/{kamarId}/{timestamp}`
```json
{
  "timestamp": 1713146400000,
  "action": "ATTENDANCE_MARKED",      // ATTENDANCE_MARKED | RECORD_UPDATED | EXPORT_PDF
  "userId": "auth_uid_ayuni",
  "userName": "Ustadzah Ayuni",
  "kamarId": "kamar_ayuni_001",
  "santriId": "santri_ayuni_001",
  "santriName": "Fitri Rahmawati",
  "date": "2026-04-15",
  "changes": {
    "sholat": { "from": null, "to": "V" },
    "absensi": { "from": null, "to": "V" }
  },
  "details": "Marked sholat & absensi attendance",
  "ipAddress": "192.168.1.100"
}
```

---

## 2. Firestore Security Rules

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper functions
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function isAdmin() {
      return request.auth.token.admin == true;
    }
    
    function isKamarWali(kamarId) {
      let waliId = get(/databases/$(database)/documents/kamar/$(kamarId)).data.waliKamarId;
      return request.auth.uid == waliId;
    }
    
    function getUserData() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data;
    }
    
    // PUBLIC RULES
    match /{document=**} {
      allow read, write: if false; // Default deny
    }
    
    // USERS Collection
    match /users/{userId} {
      // Read own profile
      allow read: if isAuthenticated() && request.auth.uid == userId;
      // Admin can read all
      allow read: if isAdmin();
      // Users create own account (handled via Auth trigger)
      allow write: if isAuthenticated() && request.auth.uid == userId;
    }
    
    // KAMAR Collection
    match /kamar/{kamarId} {
      // All authenticated users can read kamar list
      allow read: if isAuthenticated();
      
      // Only wali kamar or admin can write
      allow write: if isAdmin() || 
                      (isAuthenticated() && 
                       request.auth.uid == resource.data.waliKamarId);
      
      // Nested collections
      match /santri/{santriId} {
        allow read: if isAuthenticated();
        allow write: if isAdmin() || 
                        isKamarWali(kamarId);
      }
    }
    
    // SANTRI Collection
    match /santri/{santriId} {
      allow read: if isAuthenticated();
      allow write: if isAdmin() || 
                      (isAuthenticated() && 
                       getUserData().kamarId == resource.data.kamarId);
    }
    
    // ATTENDANCE Collection (Most critical)
    match /attendance/{kamarId}/{date}/{santriId} {
      // Authenticated users can read attendance data
      allow read: if isAuthenticated();
      
      // Write: Only kamar wali or admin
      allow create, update: if (isAdmin() || isKamarWali(kamarId)) && 
                               isValidAttendanceRecord();
      
      // Validate attendance record structure
      function isValidAttendanceRecord() {
        let incomingData = request.resource.data;
        return incomingData.keys().hasAll(['activities', 'markedBy', 'markedAt']) &&
               incomingData.activities is map &&
               incomingData.markedAt is number &&
               incomingData.markedBy is string;
      }
    }
    
    // WEEKLY SUMMARY Collection
    match /weeklySummary/{kamarId}/{weekStartDate} {
      allow read: if isAuthenticated();
      allow write: if isAdmin() || isKamarWali(kamarId);
    }
    
    // MONTHLY SUMMARY Collection
    match /monthlySummary/{kamarId}/{month} {
      allow read: if isAuthenticated();
      allow write: if isAdmin() || isKamarWali(kamarId);
    }
    
    // AUDIT LOG Collection
    match /auditLog/{kamarId}/{timestamp} {
      allow read: if isAdmin() || isKamarWali(kamarId);
      allow write: if isAdmin(); // Only system/admin can write logs
    }
  }
}
```

---

## 3. Firebase Realtime Database Structure (Alternative)

If using Realtime Database instead of Firestore:

```
{
  "users": {
    "uid_ayuni": {
      "email": "ayuni@pesantren.id",
      "name": "Ustadzah Ayuni",
      "role": "ustadzah",
      "kamarId": "kamar_ayuni_001",
      "createdAt": 1713146400000,
      "isActive": true
    }
  },
  
  "kamar": {
    "kamar_ayuni_001": {
      "name": "Kamar Ayuni",
      "waliKamarId": "uid_ayuni",
      "waliKamarName": "Ustadzah Ayuni",
      "totalSantri": 47,
      "createdAt": 1713146400000
    }
  },
  
  "santri": {
    "santri_ayuni_001": {
      "name": "Fitri Rahmawati",
      "nomorUrut": 1,
      "kelas": "3A",
      "kamarId": "kamar_ayuni_001",
      "createdAt": 1713146400000,
      "status": "active"
    }
  },
  
  "attendance": {
    "kamar_ayuni_001": {
      "2026-04-15": {
        "santri_ayuni_001": {
          "sholat": "V",
          "absensi": "V",
          "total": 2,
          "markedBy": "uid_ayuni",
          "markedAt": 1713146400000
        }
      }
    }
  }
}
```

### RTDB Security Rules
```json
{
  "rules": {
    "users": {
      "$uid": {
        ".read": "$uid === auth.uid || root.child('users').child(auth.uid).child('role').val() === 'admin'",
        ".write": "$uid === auth.uid || root.child('users').child(auth.uid).child('role').val() === 'admin'"
      }
    },
    
    "kamar": {
      ".read": "auth !== null",
      "$kamarId": {
        ".write": "auth !== null && (root.child('kamar').child($kamarId).child('waliKamarId').val() === auth.uid || root.child('users').child(auth.uid).child('role').val() === 'admin')"
      }
    },
    
    "attendance": {
      ".read": "auth !== null",
      "$kamarId": {
        ".write": "auth !== null && (root.child('kamar').child($kamarId).child('waliKamarId').val() === auth.uid || root.child('users').child(auth.uid).child('role').val() === 'admin')"
      }
    }
  }
}
```

---

## 4. Data Indexing Strategy

### Firestore Indexes (auto-created or manual)
```
1. Collection: attendance
   Fields: 
   - kamarId (Ascending)
   - date (Descending)
   Purpose: Get attendance by kamar + date range

2. Collection: weeklySummary
   Fields:
   - kamarId (Ascending)
   - weekStartDate (Descending)
   Purpose: Get weekly reports efficiently

3. Collection: santri
   Fields:
   - kamarId (Ascending)
   - status (Ascending)
   Purpose: Filter active santri per kamar

4. Collection: auditLog
   Fields:
   - kamarId (Ascending)
   - timestamp (Descending)
   Purpose: Get recent audit logs
```

---

## 5. Data Size Estimation

```
Assumptions:
- 6 Kamar (rooms)
- ~45 Santri per Kamar (270 total)
- 8 Activities per day
- 365 days per year
- 30-month data retention

Storage Calculations:

USERS:
6 Ustadzah × ~2KB = 12 KB

KAMAR:
6 Kamar × ~1KB = 6 KB

SANTRI:
270 Santri × ~1.5KB = 405 KB

ATTENDANCE (Annual):
270 Santri × 365 days × 8 activities × ~500 bytes = ~400 MB

WEEKLY SUMMARIES (Annual):
270 Santri × 52 weeks × ~2KB = ~28 MB

MONTHLY SUMMARIES (Annual):
270 Santri × 12 months × ~1.5KB = ~4.8 MB

AUDIT LOGS (Annual):
~10,000 operations/year × ~2KB = ~20 MB

TOTAL (30 months):
~600 GB

Firestore free tier: 1 GB storage
Recommended plan: Blaze (pay-as-you-go)
Estimated monthly cost: $5-15 USD
```

---

## 6. Backup & Recovery Strategy

### Daily Backups
```
1. Firebase automated backup (available in Blaze plan)
2. Manual export every Friday to Google Cloud Storage
3. Local export to admin device

Retention policy:
- Daily backups: 30 days
- Weekly backups: 3 months
- Monthly backups: 1 year
```

### Recovery Procedure
```
1. Identify corruption/issue
2. Stop all write operations
3. Restore from nearest backup
4. Validate data integrity
5. Resume normal operations
6. Notify stakeholders
```

---

## 7. Real-time Sync Strategy

### Client-side (React App)
```javascript
// Listen for real-time updates
const q = query(
  collection(db, "attendance"),
  where("kamarId", "==", currentKamarId),
  where("date", "==", today)
);

const unsubscribe = onSnapshot(q, (snapshot) => {
  // Update local state when Firebase data changes
  snapshot.docChanges().forEach((change) => {
    if (change.type === "added" || change.type === "modified") {
      updateLocalState(change.doc.data());
    }
  });
});

// Cleanup on unmount
return () => unsubscribe();
```

### Offline Support
```javascript
// Enable offline persistence
import { enableIndexedDbPersistence } from "firebase/firestore";

try {
  await enableIndexedDbPersistence(db);
} catch (err) {
  if (err.code === 'failed-precondition') {
    // Multiple tabs open
  } else if (err.code === 'unimplemented') {
    // Browser doesn't support persistence
  }
}

// Queries work offline + sync when back online
```

---

## 8. Performance Optimization

### Query Optimization
```javascript
// ❌ BAD: Loads all attendance ever
const allAttendance = await getDocs(collection(db, "attendance"));

// ✅ GOOD: Paginated + filtered
const q = query(
  collection(db, "attendance"),
  where("kamarId", "==", kamarId),
  where("date", ">=", startDate),
  where("date", "<=", endDate),
  limit(100)
);
```

### Caching Strategy
```javascript
// Cache computed summaries in weeklySummary collection
// Avoid recalculating on every view

// TTL for cache: 24 hours
const cacheKey = `summary_${kamarId}_${weekStart}`;
const cached = localStorage.getItem(cacheKey);
const cachedTime = localStorage.getItem(cacheKey + "_time");

if (cached && Date.now() - cachedTime < 24*60*60*1000) {
  return JSON.parse(cached);
}

// Otherwise compute and save
const summary = computeWeeklySummary(attendanceData);
localStorage.setItem(cacheKey, JSON.stringify(summary));
localStorage.setItem(cacheKey + "_time", Date.now());
```

---

## 9. Activity Codes Reference

| Code | Full Name | Description |
|------|-----------|-------------|
| **S** | Sholat | Daily prayer attendance |
| **Z** | Zebra/Disiplin | Discipline/conduct |
| **A** | Absensi | General attendance |
| **M** | Makan | Meal attendance |
| **I** | Iqro | Quran reading lessons |
| **TQ** | Tahfiz Quran | Quran memorization |
| **TM** | Tahsin Makhraj | Proper pronunciation |
| **TS** | Tahsin Special | Advanced recitation |
| **T** | Total | Total count |
| **K** | Khusus | Special activity |
| **W** | Wali | Guardian-related |
| **H** | Hifalan | Memorization check |
| **MU** | Mushaf | Quran reading |
| **BU** | Ba'iyah | Pledge ceremony |
| **BA** | Ba'iyah | Covenant/pledge |
| **MD** | Muraja'ah | Quran review |

---

## 10. Attendance Status Codes

| Code | Value | Meaning | Count as Present |
|------|-------|---------|------------------|
| **V** | V | Hadir (Present) | ✅ Yes |
| **−** | − | Izin (Excused) | ❌ No, but acceptable |
| **α** | α | Alpa (Absent) | ❌ No, not acceptable |
| **S** | S | Sakit (Sick) | ❌ No, but acceptable |
| **TL** | TL | Terlambat (Late) | ⚠️ Partial credit |

---

**Document Version**: 1.0  
**Created**: 2026-04-15  
**Last Modified**: 2026-04-15

