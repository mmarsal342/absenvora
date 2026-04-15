# 📋 Planning: Absensi Kegiatan Santri App

**Project**: Attendance tracking application for student activities in dormitory settings  
**Status**: Planning Phase  
**Last Updated**: 2026-04-15

---

## 📌 Executive Summary

Sistem absensi digital untuk mengelola kehadiran santri (pesantren students) dalam kegiatan harian. App ini akan mereplace file Excel yang ada dan menyediakan:
- ✅ Real-time attendance marking
- ✅ Cloud sync via Firebase
- ✅ Multi-user login (Ustadzah/teachers per room)
- ✅ Weekly & monthly reports
- ✅ Offline capability (localStorage fallback)

---

## 🎯 Current Data Structure (dari Excel)

### File Overview
```
File: Absensi_Kegiatan_Santri_Pewali_kamar__1_.xlsx
Sheets: 6 active + 1 empty
- Ustadzah Ayuni (47 santri)
- Ustadzah Mia (46 santri)
- Ustadzah Salbiyah (46 santri)
- Ustadzah Salma (46 santri)
- Ustadzah Syifaa (34 santri)
- Ustadzah Adawiyah (46 santri)
```

### Data Columns Per Sheet
```
NO | NAMA SANTRI | KELAS | [7 MINGGU PERKEGIATAN] × [9 KOLOM AKTIVITAS]
                          + [REKAPAN SEPEKAN]

Aktivitas Codes:
- S (Sholat/Prayer)
- Z (Zebra?/Discipline?)
- A (Absensi/Attendance)
- M (Makan/Meals)
- I (Iqro/Quran study)
- TQ (Tahfiz Quran)
- TM (Tahsin/Tajweed)
- TS (Tahsin?)
- T (Total/Totalitas)
- K (Khusus/Special)
- W (Wali/Guardian)
- H (Hifalan/Memorization)
- MU (Mushaf/Quran)
- BU (Bu?)
- BA (Ba'iyah/Bai'ah/Pledge)
- MD (Muraja'ah/Review)

Attendance Status (cell values):
V = Hadir/Present
- = Izin/Excused
α = Alpa/Absent
S = Sakit/Sick
TL = Terlambat/Late
```

---

## 🏗️ Application Architecture

### Tech Stack
```
Frontend:
- React.js (Web UI)
- TypeScript (Type safety)
- Tailwind CSS (Styling)
- React Router (Navigation)

Backend/Database:
- Firebase Realtime Database / Firestore
- Firebase Authentication (Email/Password)
- Firebase Hosting (Optional)

Offline:
- localStorage (Session cache)
- IndexedDB (Large datasets)
```

### Key Components

```
┌─────────────────────────────────────────────────┐
│         ABSENSI KEGIATAN SANTRI APP             │
├─────────────────────────────────────────────────┤
│                                                 │
│  ┌──────────────────────────────────────────┐  │
│  │     AUTH LAYER (Firebase)                │  │
│  │  - Login: email/password                 │  │
│  │  - Role-based access (Ustadzah/Admin)   │  │
│  │  - Session persistence                  │  │
│  └──────────────────────────────────────────┘  │
│                      ↓                          │
│  ┌──────────────────────────────────────────┐  │
│  │    MAIN DASHBOARD (Role-based)          │  │
│  │  - My Kamar / My Santri                 │  │
│  │  - Quick stats (attendance %)           │  │
│  │  - Recent updates                       │  │
│  └──────────────────────────────────────────┘  │
│                      ↓                          │
│  ┌──────────────────────────────────────────┐  │
│  │   ATTENDANCE MARKING (Grid Interface)    │  │
│  │  - Santri list (left)                   │  │
│  │  - Days/Activities (columns)            │  │
│  │  - Click-to-mark: V / - / α / S / TL    │  │
│  │  - Auto-save to Firebase                │  │
│  └──────────────────────────────────────────┘  │
│                      ↓                          │
│  ┌──────────────────────────────────────────┐  │
│  │    REPORTS & ANALYTICS                  │  │
│  │  - Weekly attendance summary            │  │
│  │  - Monthly trends                       │  │
│  │  - Per-santri attendance %              │  │
│  │  - Export to PDF/Excel                  │  │
│  └──────────────────────────────────────────┘  │
│                      ↓                          │
│  ┌──────────────────────────────────────────┐  │
│  │    FIREBASE REALTIME DATABASE            │  │
│  │  - Auto-sync across devices            │  │
│  │  - Real-time updates                    │  │
│  │  - Offline fallback (localStorage)      │  │
│  └──────────────────────────────────────────┘  │
│                                                 │
└─────────────────────────────────────────────────┘
```

---

## 📊 Database Schema (Firestore/RTDB)

### Collections/Paths Structure

```
firebase_root/
├── users/
│   ├── {userId}/
│   │   ├── email: string
│   │   ├── name: string (Ustadzah name)
│   │   ├── role: string (ustadzah | admin)
│   │   ├── kamarId: string (FK to kamar)
│   │   └── createdAt: timestamp
│
├── kamar/
│   ├── {kamarId}/
│   │   ├── name: string (Kamar Ayuni, Kamar Mia, etc)
│   │   ├── waliKamar: string (Ustadzah name)
│   │   ├── waliKamarId: string (FK to users)
│   │   └── createdAt: timestamp
│
├── santri/
│   ├── {santriId}/
│   │   ├── name: string
│   │   ├── kelas: string
│   │   ├── kamarId: string (FK to kamar)
│   │   ├── nomorUrut: number
│   │   └── createdAt: timestamp
│
├── attendance/
│   ├── {kamarId}/
│   │   ├── {date}/  (YYYY-MM-DD format)
│   │   │   ├── {santriId}/
│   │   │   │   ├── sholat: "V" | "-" | "α" | "S" | "TL"
│   │   │   │   ├── zebra: "V" | "-" | "α" | "S" | "TL"
│   │   │   │   ├── absensi: "V" | "-" | "α" | "S" | "TL"
│   │   │   │   ├── makan: "V" | "-" | "α" | "S" | "TL"
│   │   │   │   ├── ... (other activities)
│   │   │   │   ├── total: number (count of V)
│   │   │   │   ├── markedBy: string (userId)
│   │   │   │   └── markedAt: timestamp
│   │   │   └── ...
│   │   └── ...
│
├── weekly_summaries/
│   ├── {kamarId}/
│   │   ├── {weekStartDate}/  (YYYY-MM-DD, Monday)
│   │   │   ├── {santriId}/
│   │   │   │   ├── totalDays: number
│   │   │   │   ├── present: number
│   │   │   │   ├── excused: number
│   │   │   ├── absent: number
│   │   │   │   └── attendancePercent: number
│   │   │   └── ...
│   │   └── ...
│
└── logs/
    ├── {kamarId}/
    │   ├── {timestamp}/
    │   │   ├── action: string
    │   │   ├── userId: string
    │   │   ├── santriId: string
    │   │   ├── date: string
    │   │   └── details: object
    │   └── ...
```

---

## 🔐 Authentication & Security

### Firebase Auth Setup
```javascript
// Sign-up: Admin only (Ustadzah registration)
// Sign-in: Email + Password
// Session: Firebase token + localStorage cache

Rules Example (Firestore):
{
  rules_version = '2';
  service cloud.firestore {
    match /databases/{database}/documents {
      // Users can only read/write their own record
      match /users/{userId} {
        allow read, write: if request.auth.uid == userId;
      }
      
      // Kamar data: readable by all authenticated, 
      // writable by kamar owner
      match /kamar/{kamarId} {
        allow read: if request.auth != null;
        allow write: if request.auth.uid == 
                   resource.data.waliKamarId;
      }
      
      // Attendance: writable by kamar wali or admin
      match /attendance/{kamarId}/... {
        allow read: if request.auth != null;
        allow write: if request.auth.uid == 
                   get(/databases/$(database)/documents/kamar/$(kamarId)).data.waliKamarId
                   || request.auth.token.admin == true;
      }
    }
  }
}
```

---

## 🎨 UI/UX Pages

### 1. Login Page
```
┌────────────────────────────────┐
│   ABSENSI KEGIATAN SANTRI      │
├────────────────────────────────┤
│                                │
│  Email:    [____________]      │
│  Password: [____________]      │
│                                │
│        [LOGIN BUTTON]          │
│                                │
│  Forgot password? [Link]       │
│  Register account? [Link]      │
│                                │
└────────────────────────────────┘
```

### 2. Dashboard (Post-Login)
```
┌──────────────────────────────────────────┐
│  👋 Welcome, Ustadzah Ayuni              │
├──────────────────────────────────────────┤
│                                          │
│  ┌─ KAMAR AYUNI ──────────────────────┐  │
│  │ 47 Santri                          │  │
│  │ Attendance This Week: 94.5%        │  │
│  │ [VIEW DETAILS]                     │  │
│  └────────────────────────────────────┘  │
│                                          │
│  ┌─ QUICK ACTIONS ────────────────────┐  │
│  │ [Mark Today's Attendance]          │  │
│  │ [View Weekly Report]               │  │
│  │ [Export to PDF]                    │  │
│  └────────────────────────────────────┘  │
│                                          │
│  ┌─ RECENT CHANGES ───────────────────┐  │
│  │ • 14:32 - Santri XYZ marked       │  │
│  │ • 14:15 - Weekly summary updated  │  │
│  │ • 13:45 - Report generated        │  │
│  └────────────────────────────────────┘  │
│                                          │
└──────────────────────────────────────────┘
```

### 3. Attendance Grid (Main Interface)
```
┌─────────────────────────────────────────────────────────────┐
│ KAMAR AYUNI - ATTENDANCE MARKING                            │
├─────────────────────────────────────────────────────────────┤
│ Date: [Today ▼]  Week: [Week 1 ▼]                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ NO | NAMA SANTRI    | S | Z | A | M | I | TQ | TM | TS | T│
│ ───┼────────────────┼───┼───┼───┼───┼───┼────┼────┼────┼──│
│  1 │ Santri A       │ V │ - │ V │ V │ V │ V  │ V  │ V  │ 7│
│  2 │ Santri B       │ V │ V │ V │ V │ - │ V  │ V  │ V  │ 7│
│  3 │ Santri C       │ - │ - │ S │ V │ V │ V  │ V  │ V  │ 6│
│    │                │   │   │   │   │   │    │    │    │  │
│    │ [Click cell to │   │   │   │   │   │    │    │    │  │
│    │  toggle: V/-/α│   │   │   │   │   │    │    │    │  │
│    │  /S/TL]       │   │   │   │   │   │    │    │    │  │
│
│  Status: ✓ Synced to Firebase (Last: 14:32)               │
│  [SAVE]  [EXPORT PDF]  [PRINT]                            │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 4. Reports Page
```
┌──────────────────────────────────────────┐
│ WEEKLY REPORT - KAMAR AYUNI              │
├──────────────────────────────────────────┤
│                                          │
│ Week of: Mon 15 Apr - Sun 21 Apr 2026   │
│                                          │
│ SUMMARY                                  │
│ ┌──────────────────────────────────────┐ │
│ │ Total Santri: 47                   │ │
│ │ Avg Attendance: 94.5%              │ │
│ │ Total Absences: 3                  │ │
│ │ Excused: 2                         │ │
│ └──────────────────────────────────────┘ │
│                                          │
│ PER-SANTRI BREAKDOWN                     │
│ ┌──────────────────────────────────────┐ │
│ │ Santri A: 100%  (7/7 days)         │ │
│ │ Santri B: 100%  (7/7 days)         │ │
│ │ Santri C: 85.7% (6/7 days)  ⚠️     │ │
│ │ ...                                │ │
│ └──────────────────────────────────────┘ │
│                                          │
│ [Export PDF] [Export Excel] [Print]     │
│                                          │
└──────────────────────────────────────────┘
```

---

## 📱 Features Breakdown

### MVP (Phase 1) - Core Functionality
- ✅ Firebase Auth (login/logout)
- ✅ Dashboard with basic stats
- ✅ Attendance grid (mark V/−/α/S/TL per day per santri)
- ✅ Real-time sync to Firebase
- ✅ Weekly summary view
- ✅ localStorage fallback (offline mode)

### Phase 2 - Enhanced Reporting
- 📊 Monthly trends & charts
- 📈 Attendance % per santri
- 🎯 Alerts for chronic absentees
- 📑 Bulk export (PDF/Excel)

### Phase 3 - Admin Panel
- 👥 User management (add/remove Ustadzah)
- 🏠 Kamar configuration
- 📋 Master santri list
- 🔍 System-wide reports
- ⚙️ Settings & preferences

### Phase 4 - Mobile Optimization
- 📱 Responsive design (tablets/phones)
- 🔄 PWA capability (installable app)
- 📡 Better offline sync
- 🔔 Push notifications (optional)

---

## 🔄 Data Migration Plan

### From Excel → Firebase

**Step 1: Parse Excel**
```javascript
// Use xlsx library to read existing file
import XLSX from 'xlsx';

const workbook = XLSX.readFile('Absensi_Kegiatan_Santri.xlsx');
sheets.forEach(sheet => {
  const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheet]);
  // Extract: name, kelas, attendance records
});
```

**Step 2: Transform to Firebase Schema**
```javascript
// Map Excel rows → Firestore documents
const santriList = [];
const attendanceRecords = {};

for each row in sheet {
  santriList.push({
    name: row['NAMA SANTRI'],
    kelas: row['KELAS'],
    kamarId: mapSheetToKamarId(sheetName),
    nomorUrut: row['NO']
  });
  
  // Parse attendance grid (9 activities × 7 weeks)
  for each week/activity {
    attendanceRecords[date][santri][activity] = value;
  }
}
```

**Step 3: Batch Upload**
- Use Firebase Admin SDK (backend job)
- Create users for each Ustadzah
- Initialize kamar collection
- Seed santri & attendance data

**Step 4: Validation**
- Verify row counts match
- Check date ranges
- Confirm all status codes (V/−/α/S/TL) are valid

---

## 🚀 Deployment & Hosting

### Option A: Firebase Hosting (Recommended)
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Initialize Firebase project
firebase init

# Build & deploy
npm run build
firebase deploy
```

### Option B: Self-hosted (Vercel/Netlify)
```bash
# Build
npm run build

# Deploy to Vercel
vercel deploy --prod
```

### Database Location
- Use Firebase Realtime Database or Firestore (Indonesia region recommended for latency)
- Enable backup rules in Firebase console

---

## 📋 Development Timeline

| Phase | Task | Duration | Dependencies |
|-------|------|----------|--------------|
| **Setup** | Firebase project, React scaffold, Auth flow | 2-3 days | — |
| **Core** | Attendance grid, marking logic, real-time sync | 5-7 days | Setup ✓ |
| **Reports** | Weekly summary, export PDF/Excel | 3-4 days | Core ✓ |
| **Testing** | Unit tests, integration tests, UAT | 3-4 days | All features ✓ |
| **Deploy** | Production build, Firebase hosting, data migration | 2-3 days | Testing ✓ |
| **Buffer** | Bug fixes, performance tuning | 2-3 days | Ongoing |
| **Total** | — | **~3-4 weeks** | — |

---

## 🛠️ Tech Setup Checklist

### Pre-requisites
- [ ] Node.js 16+ installed
- [ ] npm/yarn package manager
- [ ] Google account (for Firebase)
- [ ] Git for version control

### Firebase Setup
- [ ] Create Firebase project (console.firebase.google.com)
- [ ] Enable Authentication (Email/Password)
- [ ] Create Firestore database (or Realtime Database)
- [ ] Set up Firestore Security Rules
- [ ] Enable Firebase Hosting
- [ ] Download serviceAccountKey.json (for Admin SDK)

### Local Development
- [ ] Clone repository
- [ ] `npm install` dependencies
- [ ] Create `.env.local` with Firebase config
- [ ] `npm start` dev server
- [ ] Test login flow with test account

### Database Seeding
- [ ] Create test kamar documents
- [ ] Add test santri records
- [ ] Load sample attendance data
- [ ] Verify Firebase rules

---

## 📞 Assumptions & Notes

1. **Email-based Login**: Each Ustadzah has a unique email (e.g., ayuni@pesantren.id)
2. **Time Zone**: App assumes Indonesia Western Time (WIB, UTC+7)
3. **Offline Mode**: localStorage stores last 7 days of data; older records sync when back online
4. **Data Retention**: All historical data retained (no auto-deletion)
5. **Excel Import**: One-time migration; Excel file no longer used post-launch
6. **Concurrent Users**: Multiple Ustadzah can view same kamar, but only assigned Ustadzah can edit
7. **Backup**: Firebase automatic daily backups; admin can export data quarterly

---

## 📚 References & Resources

### Documentation
- [Firebase Authentication Docs](https://firebase.google.com/docs/auth)
- [Firestore Database Docs](https://firebase.google.com/docs/firestore)
- [React + Firebase Guide](https://firebase.google.com/docs/web/setup)

### Libraries
- **React**: ^18.2.0
- **Firebase**: ^10.0.0
- **Tailwind CSS**: ^3.4.0
- **React Router**: ^6.20.0
- **axios** (for API calls, if needed)
- **date-fns** (date manipulation)
- **jspdf / xlsx** (export functionality)

### Tools
- Visual Studio Code
- Firebase Emulator Suite (local dev)
- Postman (API testing, optional)
- GitHub (version control & CI/CD)

---

## ✅ Sign-Off

**Planning Document Status**: ✅ **COMPLETE**

This document is ready for:
1. Stakeholder review & approval
2. Development team kickoff
3. Firebase project initialization
4. Design mockups & wireframing

**Next Steps**:
- [ ] Share planning with team
- [ ] Get final approval from project owner
- [ ] Begin Firebase setup & React scaffold
- [ ] Start UI/UX mockups

---

**Document Version**: 1.0  
**Created**: 2026-04-15  
**Author**: Claude AI  
**Last Modified**: 2026-04-15

---

## Appendix: Glossary

| Term | Meaning |
|------|---------|
| **Santri** | Students in Islamic boarding school (pesantren) |
| **Pesantren** | Islamic boarding school |
| **Kamar** | Dormitory room (housing unit) |
| **Wali Kamar** | Room guardian/supervisor (Ustadzah) |
| **Ustadzah** | Female Islamic teacher/mentor |
| **Kegiatan** | Activities/events |
| **Absensi** | Attendance record |
| **V** | Hadir (Present) |
| **−** | Izin (Excused/Permission) |
| **α** | Alpa (Absent without permission) |
| **S** | Sakit (Sick) |
| **TL** | Terlambat (Late) |
| **Sholat** | Prayer |
| **Tahfiz** | Quran memorization program |
| **Tajweed** | Proper Quran recitation |
| **Iqro'** | Quran reading lessons |

