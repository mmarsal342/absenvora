import { useState, useEffect, useCallback } from 'react';
import { collection, query, where, getDocs, doc, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';

export function useAttendance(kamarId, date, activitiesConfig) {
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(true);
  const [synced, setSynced] = useState(true);
  const [error, setError] = useState(null);

  // Load from local storage
  useEffect(() => {
    if (!kamarId || !date) return;
    
    setLoading(true);
    const cacheKey = `absensi_${kamarId}_${date}`;
    const localData = localStorage.getItem(cacheKey);

    if (localData) {
      setAttendance(JSON.parse(localData));
      // Assume local changes are not yet synced if they just pulled from cache on startup
      // For MVP, we pretend it's synced until they change it, or we rely on 'Sync' button.
      setSynced(false); 
    } else {
      setAttendance({});
      setSynced(true);
    }
    setLoading(false);
  }, [kamarId, date]);

  // Update logic: purely local
  const updateAttendance = useCallback((santriId, activity, status) => {
    setSynced(false);
    
    setAttendance(prev => {
      const next = {
        ...prev,
        [santriId]: {
          ...(prev[santriId] || {}),
          [activity]: status
        }
      };
      // Save locally
      localStorage.setItem(`absensi_${kamarId}_${date}`, JSON.stringify(next));
      return next;
    });
  }, [kamarId, date]);

  // Bulk purely local update for a single Santri (Sapu Jagat)
  const bulkUpdateAttendance = useCallback((santriId, status, allActivities) => {
    setSynced(false);
    
    setAttendance(prev => {
      // Build an object where every activity is set to the specific status
      const bulkOverride = {};
      allActivities.forEach(act => {
        bulkOverride[act.id] = status;
      });

      const next = {
        ...prev,
        [santriId]: bulkOverride
      };
      
      localStorage.setItem(`absensi_${kamarId}_${date}`, JSON.stringify(next));
      return next;
    });

  }, [kamarId, date]);

  // Batch Push Logic
  const syncToServer = async (userId) => {
    try {
      setLoading(true);
      setError(null);
      // Construct documents
      // In Firestore we write to `/attendance/{kamarId}_{date}_{santriId}`
      const promises = Object.entries(attendance).map(([santriId, activities]) => {
         // Because we defaulted to 'V' in UI, we should actually construct the 'V' default payload 
         // if activities are missing. But to keep UI fast, we just upload exactly what the user selected.
         // Unselected acts are assumed generic 'V'.
         
         const recordId = `${kamarId}_${date}_${santriId}`;
         const docRef = doc(db, 'attendance', recordId);
         
         return setDoc(docRef, {
           kamarId,
           date,
           santriId,
           markedBy: userId,
           markedAt: new Date().getTime(),
           activities: activities
         }, { merge: true });
      });

      await Promise.all(promises);
      setSynced(true);
      
      // Cleanup older caches so localStorage doesn't bloat endlessly
      // Find keys that are absensi_ but not today and remove (optional next step)
      
    } catch (err) {
      console.error('Error syncing:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return { attendance, loading, synced, error, updateAttendance, bulkUpdateAttendance, syncToServer };
}
