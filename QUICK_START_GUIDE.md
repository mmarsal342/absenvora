# 🚀 Quick Start Guide - Absensi Kegiatan Santri App

**TL;DR**: 4-week implementation plan untuk digital attendance app dengan Firebase + React

---

## 📋 What You're Building

A **real-time attendance tracking system** untuk santri (pesantren students) dengan:
- ✅ Cloud sync via Firebase
- ✅ Multi-user login (per ustadzah/kamar)
- ✅ Weekly & monthly reports
- ✅ Offline support
- ✅ Web + mobile responsive

**Current State**: 6 Excel sheets × 6 kamar × ~270 santri  
**Target**: Single web app, real-time, cloud-backed, no more Excel

---

## 🎯 Minimum Viable Product (MVP)

### Week 1: Setup & Auth
```
Days 1-2: Firebase Project Setup
  - Create Firebase project (console.firebase.google.com)
  - Enable Firestore database
  - Enable Firebase Authentication (Email/Password)
  - Create test users (ustadzah@pesantren.id)

Days 3-4: React Scaffold + Login Page
  - Create React app (Vite or CRA)
  - Install: firebase, react-router, tailwind
  - Build LoginForm component
  - Implement AuthContext + useAuth hook

Days 5-7: Dashboard + Auth Flow
  - Create Dashboard page (post-login)
  - Implement logout functionality
  - Add protected routes
  - Test login → dashboard → logout flow
```

### Week 2: Attendance Marking Grid
```
Days 1-3: AttendanceGrid Component
  - Build grid UI (santri rows, activity columns)
  - Create AttendanceCell component (clickable)
  - Status toggle: V → − → α → S → TL → V
  - Auto-mark with different colors

Days 4-5: Firebase Integration
  - Create attendanceService (mark, fetch)
  - Connect grid to Firebase real-time writes
  - Test: Click cell → saves to Firebase

Days 6-7: Offline & Caching
  - Add localStorage fallback
  - Cache last 7 days of data
  - Sync queue for offline changes
```

### Week 3: Reports & Export
```
Days 1-3: Weekly Summary
  - Query attendance data for week
  - Compute attendance % per santri
  - Display in table format

Days 4-5: Export to PDF & Excel
  - Install jspdf, xlsx libraries
  - Build ExportPDF component
  - Build ExportExcel component
  - Test: Export → verify file content

Days 6-7: Monthly Summary + Charts (Optional)
  - Create monthly aggregated view
  - Add simple bar chart (attendance trends)
```

### Week 4: Testing & Deployment
```
Days 1-2: Data Migration
  - Parse Excel file → Firestore documents
  - Create santri records
  - Load historical attendance data
  - Verify counts match

Days 3-4: Testing & QA
  - Login flow test
  - Attendance marking test
  - Report generation test
  - Export test
  - Offline mode test

Days 5-7: Production Deployment
  - Build for production (npm run build)
  - Deploy to Firebase Hosting
  - DNS configuration (if custom domain)
  - User training & go-live
```

---

## 📁 File Structure (Copy-Paste Ready)

```bash
# Create project
npx create-react-app absensi-kegiatan-santri
# OR
npm create vite@latest absensi-kegiatan-santri -- --template react
cd absensi-kegiatan-santri

# Install dependencies
npm install firebase react-router-dom tailwindcss postcss autoprefixer
npm install jspdf jspdf-autotable xlsx date-fns

# Setup Tailwind
npx tailwindcss init -p

# Create folder structure
mkdir -p src/{components,pages,services,hooks,utils,styles}
mkdir -p src/components/{Auth,Dashboard,AttendanceGrid,Reports,Common}
```

---

## 🔑 Firebase Configuration

### Step 1: Create Firebase Project
1. Go to **console.firebase.google.com**
2. Click **"Create a new project"**
3. Name: `absensi-kegiatan-santri`
4. Uncheck "Enable Google Analytics" (optional)
5. Click **Create Project**

### Step 2: Setup Authentication
1. In Firebase console, go to **Authentication**
2. Click **Get Started**
3. Click **Email/Password** provider
4. Toggle **Enable** → Save
5. Go to **Users** tab, click **Add User**
   - Email: `ayuni@pesantren.id`
   - Password: `test123456` (change later)
   - Create

### Step 3: Create Firestore Database
1. In Firebase console, go to **Firestore Database**
2. Click **Create Database**
3. Start in **production mode** (we'll add rules)
4. Location: **asia-southeast1** (Indonesia)
5. Click **Enable**

### Step 4: Get Config & Update .env
1. Go to **Project Settings** (gear icon)
2. Scroll down to **Your apps** section
3. Click **</>** (web app)
4. Copy the `firebaseConfig` object
5. Create `.env.local` in your project root:

```env
REACT_APP_FIREBASE_API_KEY=YOUR_API_KEY
REACT_APP_FIREBASE_AUTH_DOMAIN=YOUR_PROJECT.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
REACT_APP_FIREBASE_STORAGE_BUCKET=YOUR_PROJECT.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=YOUR_SENDER_ID
REACT_APP_FIREBASE_APP_ID=YOUR_APP_ID
REACT_APP_FIREBASE_DATABASE_URL=https://YOUR_PROJECT.firebaseio.com
```

---

## 💻 Core Code Snippets

### 1. Firebase Init (src/services/firebase.js)
```javascript
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
```

### 2. Login Component (src/components/Auth/LoginForm.jsx)
```javascript
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../services/firebase';
import { useState } from 'react';

export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={handleLogin} className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Absensi Santri</h1>
      
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full p-2 border rounded mb-4"
        required
      />
      
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="w-full p-2 border rounded mb-4"
        required
      />
      
      {error && <p className="text-red-500 mb-4">{error}</p>}
      
      <button
        type="submit"
        className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600"
      >
        Login
      </button>
    </form>
  );
}
```

### 3. Attendance Cell (src/components/AttendanceGrid/AttendanceCell.jsx)
```javascript
const STATUS_COLORS = {
  'V': 'bg-green-200',
  '-': 'bg-yellow-200',
  'α': 'bg-red-200',
  'S': 'bg-orange-200',
  'TL': 'bg-blue-200'
};
const STATUSES = ['V', '-', 'α', 'S', 'TL'];

export default function AttendanceCell({ value, onChange }) {
  const handleClick = () => {
    const idx = STATUSES.indexOf(value || 'V');
    const nextValue = STATUSES[(idx + 1) % STATUSES.length];
    onChange(nextValue);
  };

  return (
    <button
      onClick={handleClick}
      className={`
        w-10 h-10 rounded border font-bold
        ${STATUS_COLORS[value] || 'bg-gray-100'}
        cursor-pointer hover:opacity-80
      `}
    >
      {value || '-'}
    </button>
  );
}
```

### 4. Mark Attendance (src/services/attendanceService.js)
```javascript
import { setDoc, doc } from 'firebase/firestore';
import { db } from './firebase';

export const markAttendance = async (kamarId, date, santriId, activity, status) => {
  const docRef = doc(db, 'attendance', kamarId, date, santriId);
  await setDoc(docRef, {
    [activity]: status,
    updatedAt: new Date()
  }, { merge: true });
};
```

---

## 📊 Firestore Rules (Paste into Firestore Console)

Go to **Firestore → Rules** and replace with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /attendance/{kamarId}/{date}/{santriId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
    }
  }
}
```

Click **Publish**.

---

## 🚀 Deployment (Firebase Hosting)

### 1. Install Firebase CLI
```bash
npm install -g firebase-tools
firebase login
```

### 2. Initialize Firebase
```bash
firebase init
# Select: Firestore, Hosting
# Public directory: dist (if using Vite) or build (if using CRA)
# Single-page app: Yes
```

### 3. Build & Deploy
```bash
npm run build
firebase deploy
```

**Your app is live!** 🎉  
Check the URL in the console (usually `https://your-project.web.app`)

---

## 🧪 Testing Checklist

- [ ] Login with test user (ayuni@pesantren.id)
- [ ] See dashboard after login
- [ ] Navigate to attendance page
- [ ] Click attendance cell → color changes
- [ ] Close app → reopen → changes persisted
- [ ] Click export PDF → file downloads
- [ ] Logout → redirects to login

---

## 📞 Common Issues & Fixes

### "Firebase is not initialized"
```javascript
// Make sure firebase.js is imported before any Firebase calls
import './services/firebase'; // Import at top of App.jsx
```

### "Permission denied" error when marking attendance
1. Go to **Firestore → Rules**
2. Make sure rules allow `write: if request.auth != null`
3. Click **Publish**

### "Module not found: jspdf"
```bash
npm install jspdf jspdf-autotable
```

### App not syncing offline
1. Check if localStorage is enabled
2. Add this to your component:
```javascript
import { enableIndexedDbPersistence } from "firebase/firestore";
enableIndexedDbPersistence(db).catch(err => console.log(err));
```

---

## 📚 Next Steps After MVP

### Phase 2: Admin Panel
- User management (add/remove Ustadzah)
- Kamar configuration
- Bulk data import

### Phase 3: Analytics
- Monthly trends
- Per-santri attendance %
- Alerts for chronic absentees

### Phase 4: Mobile App
- React Native or Flutter
- Same Firebase backend
- Offline-first sync

---

## 📖 Documentation Links

- [Firebase Setup Guide](https://firebase.google.com/docs/web/setup)
- [React Router Docs](https://reactrouter.com/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Firestore Docs](https://firebase.google.com/docs/firestore)

---

## 💬 Need Help?

Refer to:
1. **PLANNING_ABSENSI_APP.md** - Full project overview
2. **FIREBASE_SCHEMA.md** - Database structure
3. **REACT_ARCHITECTURE.md** - Component architecture

---

**Status**: ✅ Ready to code!  
**Estimated Time**: 3-4 weeks (solo dev) or 2 weeks (team of 2)  
**Support**: All documents included

Happy coding! 🎉

