# React Component Architecture & Development Setup

## 1. Project Folder Structure

```
absensi-kegiatan-santri/
│
├── public/
│   ├── index.html
│   ├── favicon.ico
│   └── manifest.json (PWA)
│
├── src/
│   ├── components/
│   │   ├── Auth/
│   │   │   ├── LoginForm.jsx
│   │   │   ├── LogoutButton.jsx
│   │   │   └── AuthContext.jsx
│   │   │
│   │   ├── Dashboard/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── StatCard.jsx
│   │   │   ├── KamarSummary.jsx
│   │   │   └── QuickActions.jsx
│   │   │
│   │   ├── AttendanceGrid/
│   │   │   ├── AttendanceGrid.jsx
│   │   │   ├── AttendanceRow.jsx
│   │   │   ├── AttendanceCell.jsx
│   │   │   ├── ActivityHeader.jsx
│   │   │   └── StatusToggle.jsx
│   │   │
│   │   ├── Reports/
│   │   │   ├── WeeklyReport.jsx
│   │   │   ├── MonthlyReport.jsx
│   │   │   ├── ReportTable.jsx
│   │   │   ├── ExportPDF.jsx
│   │   │   └── ExportExcel.jsx
│   │   │
│   │   ├── Admin/
│   │   │   ├── AdminPanel.jsx
│   │   │   ├── UserManagement.jsx
│   │   │   ├── KamarManagement.jsx
│   │   │   ├── SantriManagement.jsx
│   │   │   └── SystemLogs.jsx
│   │   │
│   │   ├── Navigation/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── BreadcrumbNav.jsx
│   │   │
│   │   └── Common/
│   │       ├── Loading.jsx
│   │       ├── ErrorBoundary.jsx
│   │       ├── Modal.jsx
│   │       ├── Toast.jsx
│   │       └── ConfirmDialog.jsx
│   │
│   ├── pages/
│   │   ├── LoginPage.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── AttendancePage.jsx
│   │   ├── ReportsPage.jsx
│   │   ├── AdminPage.jsx
│   │   └── NotFoundPage.jsx
│   │
│   ├── services/
│   │   ├── firebase.js (Firebase config & init)
│   │   ├── authService.js
│   │   ├── attendanceService.js
│   │   ├── reportService.js
│   │   ├── userService.js
│   │   └── offlineService.js
│   │
│   ├── hooks/
│   │   ├── useAuth.js
│   │   ├── useAttendance.js
│   │   ├── useUser.js
│   │   ├── useLocalStorage.js
│   │   └── useSyncStatus.js
│   │
│   ├── utils/
│   │   ├── dateUtils.js
│   │   ├── validationUtils.js
│   │   ├── exportUtils.js
│   │   ├── formatUtils.js
│   │   └── constants.js
│   │
│   ├── styles/
│   │   ├── tailwind.css
│   │   ├── global.css
│   │   ├── components.css
│   │   └── animations.css
│   │
│   ├── App.jsx
│   ├── App.css
│   ├── index.js
│   └── index.css
│
├── .env.example
├── .env.local (not committed)
├── .gitignore
├── firebase.json
├── package.json
├── tailwind.config.js
├── tsconfig.json (if using TypeScript)
├── vite.config.js (if using Vite)
└── README.md
```

---

## 2. Component Hierarchy

```
<App>
  ├── <Router>
  │   ├── <AuthLayout>
  │   │   └── <LoginPage>
  │   │       ├── <LoginForm>
  │   │       └── <Toast>
  │   │
  │   └── <MainLayout>
  │       ├── <Navbar>
  │       ├── <Sidebar>
  │       │
  │       └── <Routes>
  │           ├── <DashboardPage>
  │           │   ├── <Dashboard>
  │           │   │   ├── <KamarSummary>
  │           │   │   ├── <StatCard> (multiple)
  │           │   │   └── <QuickActions>
  │           │   └── <Loading>
  │           │
  │           ├── <AttendancePage>
  │           │   ├── <DateSelector>
  │           │   ├── <AttendanceGrid>
  │           │   │   ├── <ActivityHeader>
  │           │   │   └── <AttendanceRow> (×47)
  │           │   │       └── <AttendanceCell> (×8 activities)
  │           │   │           └── <StatusToggle>
  │           │   ├── <SyncStatus>
  │           │   └── <ActionBar>
  │           │
  │           ├── <ReportsPage>
  │           │   ├── <ReportSelector>
  │           │   ├── <WeeklyReport>
  │           │   │   ├── <ReportTable>
  │           │   │   └── <ReportChart>
  │           │   ├── <ExportPDF>
  │           │   └── <ExportExcel>
  │           │
  │           ├── <AdminPage>
  │           │   ├── <AdminPanel>
  │           │   ├── <UserManagement>
  │           │   ├── <KamarManagement>
  │           │   └── <SantriManagement>
  │           │
  │           └── <NotFoundPage>
  │
  └── <AuthContext.Provider>
      └── (provides user, kamar, loading state)
```

---

## 3. Key Components Detail

### Auth/LoginForm.jsx
```jsx
import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../services/firebase';
import Toast from './Common/Toast';

export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Redirect handled by auth state change
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleLogin} className="login-form">
      <div className="form-group">
        <label>Email</label>
        <input 
          type="email" 
          value={email} 
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      
      <div className="form-group">
        <label>Password</label>
        <input 
          type="password" 
          value={password} 
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>

      {error && <Toast type="error" message={error} />}

      <button type="submit" disabled={loading}>
        {loading ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
}
```

### AttendanceGrid/AttendanceCell.jsx
```jsx
import React from 'react';

const STATUSES = ['V', '-', 'α', 'S', 'TL'];
const STATUS_COLORS = {
  'V': 'bg-green-100',
  '-': 'bg-yellow-100',
  'α': 'bg-red-100',
  'S': 'bg-orange-100',
  'TL': 'bg-blue-100'
};

export default function AttendanceCell({ 
  santriId, 
  activity, 
  status, 
  onStatusChange 
}) {
  const handleClick = () => {
    const currentIndex = STATUSES.indexOf(status);
    const nextStatus = STATUSES[(currentIndex + 1) % STATUSES.length];
    onStatusChange(santriId, activity, nextStatus);
  };

  return (
    <button
      onClick={handleClick}
      className={`
        cell w-12 h-12 
        border rounded 
        flex items-center justify-center
        cursor-pointer
        font-bold
        transition-colors
        ${STATUS_COLORS[status] || 'bg-gray-100'}
        hover:opacity-80
      `}
      title={`Click to change: ${status}`}
    >
      {status}
    </button>
  );
}
```

### Reports/ExportPDF.jsx
```jsx
import React from 'react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export default function ExportPDF({ data, kamarName, weekStart }) {
  const handleExport = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(16);
    doc.text(`Laporan Absensi Mingguan`, 14, 22);
    doc.setFontSize(12);
    doc.text(`Kamar: ${kamarName}`, 14, 32);
    doc.text(`Minggu: ${weekStart}`, 14, 40);

    // Table
    doc.autoTable({
      head: [['NO', 'NAMA SANTRI', 'HADIR', 'IZIN', 'ALPA', '%']],
      body: data.map((row, idx) => [
        idx + 1,
        row.name,
        row.present,
        row.excused,
        row.absent,
        row.percent.toFixed(1) + '%'
      ]),
      startY: 50
    });

    // Footer
    doc.setFontSize(10);
    doc.text(
      `Generated: ${new Date().toLocaleString('id-ID')}`,
      14,
      doc.lastAutoTable.finalY + 10
    );

    doc.save(`laporan_${kamarName}_${weekStart}.pdf`);
  };

  return (
    <button 
      onClick={handleExport}
      className="btn btn-primary"
    >
      📥 Export PDF
    </button>
  );
}
```

---

## 4. Firebase Service Integration

### services/firebase.js
```javascript
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
  databaseURL: process.env.REACT_APP_FIREBASE_DATABASE_URL,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app); // Using Firestore
export const realtimeDb = getDatabase(app); // Alternative: Realtime DB

export default app;
```

### services/attendanceService.js
```javascript
import { 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  query, 
  where,
  orderBy,
  limit 
} from 'firebase/firestore';
import { db } from './firebase';

export const markAttendance = async (kamarId, date, santriId, activity, status, userId) => {
  try {
    const docRef = doc(
      db, 
      'attendance', 
      kamarId, 
      date, 
      santriId
    );

    const data = await getDoc(docRef);
    const existing = data.exists() ? data.data() : { activities: {} };

    await setDoc(docRef, {
      ...existing,
      santriId,
      date,
      activities: {
        ...existing.activities,
        [activity]: status
      },
      total: Object.values({...existing.activities, [activity]: status}).filter(s => s === 'V').length,
      markedBy: userId,
      markedAt: new Date().getTime()
    }, { merge: true });

    return { success: true };
  } catch (error) {
    console.error('Error marking attendance:', error);
    return { success: false, error: error.message };
  }
};

export const getAttendanceByDate = async (kamarId, date) => {
  try {
    const q = query(
      collection(db, 'attendance', kamarId, date),
      orderBy('markedAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => doc.data());
  } catch (error) {
    console.error('Error fetching attendance:', error);
    return [];
  }
};

export const getWeeklySummary = async (kamarId, weekStart) => {
  try {
    const docRef = doc(db, 'weeklySummary', kamarId, weekStart);
    const data = await getDoc(docRef);
    return data.exists() ? data.data() : null;
  } catch (error) {
    console.error('Error fetching summary:', error);
    return null;
  }
};
```

### services/offlineService.js
```javascript
import { useLocalStorage } from '../hooks/useLocalStorage';

const CACHE_PREFIX = 'absensi_';
const CACHE_TTL = 7 * 24 * 60 * 60 * 1000; // 7 days

export const cacheData = (key, data) => {
  const cacheKey = CACHE_PREFIX + key;
  localStorage.setItem(cacheKey, JSON.stringify({
    data,
    timestamp: Date.now()
  }));
};

export const getCachedData = (key) => {
  const cacheKey = CACHE_PREFIX + key;
  const cached = localStorage.getItem(cacheKey);
  
  if (!cached) return null;
  
  const { data, timestamp } = JSON.parse(cached);
  
  // Check if cache is expired
  if (Date.now() - timestamp > CACHE_TTL) {
    localStorage.removeItem(cacheKey);
    return null;
  }
  
  return data;
};

export const clearCache = () => {
  Object.keys(localStorage).forEach(key => {
    if (key.startsWith(CACHE_PREFIX)) {
      localStorage.removeItem(key);
    }
  });
};

export const getLocalAttendance = (kamarId, date) => {
  return getCachedData(`attendance_${kamarId}_${date}`);
};

export const setLocalAttendance = (kamarId, date, data) => {
  cacheData(`attendance_${kamarId}_${date}`, data);
};
```

---

## 5. Custom Hooks

### hooks/useAuth.js
```javascript
import { useState, useEffect, useContext, createContext } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../services/firebase';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
```

### hooks/useAttendance.js
```javascript
import { useState, useEffect } from 'react';
import { markAttendance, getAttendanceByDate } from '../services/attendanceService';
import { getLocalAttendance, setLocalAttendance } from '../services/offlineService';

export function useAttendance(kamarId, date) {
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(true);
  const [synced, setSynced] = useState(true);

  useEffect(() => {
    const loadAttendance = async () => {
      // Try to get from cache first
      const cached = getLocalAttendance(kamarId, date);
      if (cached) {
        setAttendance(cached);
      }

      try {
        // Fetch from Firebase
        const data = await getAttendanceByDate(kamarId, date);
        const mapped = {};
        data.forEach(record => {
          mapped[record.santriId] = record.activities;
        });
        setAttendance(mapped);
        setLocalAttendance(kamarId, date, mapped); // Cache it
      } catch (error) {
        console.error('Error loading attendance:', error);
      } finally {
        setLoading(false);
      }
    };

    loadAttendance();
  }, [kamarId, date]);

  const updateAttendance = async (santriId, activity, status) => {
    setSynced(false);

    // Update local state immediately
    setAttendance(prev => ({
      ...prev,
      [santriId]: {
        ...(prev[santriId] || {}),
        [activity]: status
      }
    }));

    try {
      // Sync to Firebase
      await markAttendance(kamarId, date, santriId, activity, status, 'currentUserId');
      setSynced(true);
    } catch (error) {
      console.error('Error updating attendance:', error);
      setSynced(false);
    }
  };

  return { attendance, loading, synced, updateAttendance };
}
```

---

## 6. Environment Configuration

### .env.example
```env
# Firebase Configuration
REACT_APP_FIREBASE_API_KEY=your_api_key_here
REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
REACT_APP_FIREBASE_APP_ID=your_app_id
REACT_APP_FIREBASE_DATABASE_URL=https://your_project.firebaseio.com

# App Configuration
REACT_APP_API_URL=http://localhost:3000
REACT_APP_ENV=development
```

---

## 7. Package Dependencies

### package.json
```json
{
  "name": "absensi-kegiatan-santri",
  "version": "1.0.0",
  "private": true,
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "firebase": "^10.7.0",
    "jspdf": "^2.5.1",
    "jspdf-autotable": "^3.5.31",
    "xlsx": "^0.18.5",
    "date-fns": "^2.30.0",
    "axios": "^1.6.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.0",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.4.31",
    "autoprefixer": "^10.4.16",
    "vite": "^5.0.0"
  },
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "lint": "eslint src",
    "firebase:emulate": "firebase emulators:start"
  }
}
```

---

## 8. Tailwind CSS Configuration

### tailwind.config.js
```javascript
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#3B82F6',
        secondary: '#10B981',
        danger: '#EF4444',
        warning: '#F59E0B',
        success: '#10B981',
      },
      spacing: {
        '128': '32rem',
      },
    },
  },
  plugins: [],
}
```

---

## 9. Development Setup Instructions

### 1. Clone & Install
```bash
git clone <repository>
cd absensi-kegiatan-santri
npm install
```

### 2. Firebase Setup
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Create .env.local
cp .env.example .env.local
# Edit .env.local with your Firebase credentials
```

### 3. Start Development Server
```bash
npm run dev
# App runs at http://localhost:5173 (Vite) or :3000 (Create React App)
```

### 4. Firebase Emulator (Optional)
```bash
firebase emulators:start
```

### 5. Build for Production
```bash
npm run build
# Output in dist/ folder
```

### 6. Deploy to Firebase Hosting
```bash
firebase deploy
```

---

## 10. Testing Strategy

### Unit Tests (Jest + React Testing Library)
```bash
npm install --save-dev jest @testing-library/react @testing-library/jest-dom

# Run tests
npm test

# Coverage
npm test -- --coverage
```

### Example Test
```javascript
// components/Auth/LoginForm.test.jsx
import { render, screen, fireEvent } from '@testing-library/react';
import LoginForm from './LoginForm';

test('renders login form', () => {
  render(<LoginForm />);
  expect(screen.getByText(/Email/i)).toBeInTheDocument();
});

test('submits form with email and password', () => {
  render(<LoginForm />);
  const emailInput = screen.getByLabelText(/Email/i);
  const passwordInput = screen.getByLabelText(/Password/i);
  const submitButton = screen.getByRole('button', { name: /Login/i });

  fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
  fireEvent.change(passwordInput, { target: { value: 'password123' } });
  fireEvent.click(submitButton);

  // Assert submission logic
});
```

---

**Document Version**: 1.0  
**Created**: 2026-04-15  
**Last Modified**: 2026-04-15

