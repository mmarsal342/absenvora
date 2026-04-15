import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { Calendar, Save, CheckCircle, RefreshCcw, CloudUpload } from 'lucide-react';
import { useAuth } from '../components/Auth/AuthContext';
import { useAttendance } from '../hooks/useAttendance';
import AttendanceCell from '../components/AttendanceGrid/AttendanceCell';
import BulkActionModal from '../components/AttendanceGrid/BulkActionModal';
import { DAILY_ACTIVITIES } from '../data/activities';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase';

export default function AttendancePage() {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const activeKamarId = localStorage.getItem('activeKamar') || null;
  
  const [santriList, setSantriList] = useState([]);
  const [loadingSantri, setLoadingSantri] = useState(true);
  
  const [targetBulkSantri, setTargetBulkSantri] = useState(null);

  // Hook for offline local logic
  const { attendance, loading, synced, updateAttendance, bulkUpdateAttendance, syncToServer } = useAttendance(activeKamarId, selectedDate);

  // 1x Read from Firebase, then cached locally mapping to the Kamar
  useEffect(() => {
    const fetchSantri = async () => {
      if (!activeKamarId) return;
      
      const cacheKey = `santri_${activeKamarId}`;
      const cached = localStorage.getItem(cacheKey);
      
      if (cached) {
         setSantriList(JSON.parse(cached));
         setLoadingSantri(false);
         return;
      }

      try {
        const q = query(collection(db, 'santri'), where('kamarId', '==', activeKamarId));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => doc.data());
        
        // Sort by NO.
        data.sort((a,b) => a.no - b.no);
        
        setSantriList(data);
        localStorage.setItem(cacheKey, JSON.stringify(data));
      } catch (err) {
        console.error('Failed to load santri:', err);
      } finally {
        setLoadingSantri(false);
      }
    };
    
    fetchSantri();
  }, [activeKamarId]);

  if (!activeKamarId) {
    return <div className="p-8 text-center text-red-500 font-bold">Harap pilih kamar terlebih dahulu di halaman Dashboard.</div>;
  }

  const handleCellChange = (santriId, activityId, newStatus) => {
    // If empty is clicked to rotate, we map starting from 'V' as default empty
    updateAttendance(santriId, activityId, newStatus);
  };

  const handleSync = async () => {
    await syncToServer(user.uid);
  };

  const handleBulkApply = (statusValue) => {
    if (targetBulkSantri) {
      bulkUpdateAttendance(targetBulkSantri.id, statusValue, DAILY_ACTIVITIES);
    }
  };

  const formattedDateString = format(new Date(selectedDate), 'EEEE, d MMMM yyyy', { locale: id });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Absensi Kegiatan</h1>
          <p className="text-gray-500 text-sm mt-1">Mengisi Santri di Kamar: <b className="uppercase">{activeKamarId.replace('_', ' ')}</b></p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Calendar className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 text-sm shadow-sm"
            />
          </div>
          <button
             onClick={handleSync}
             disabled={loading || synced}
             className="btn text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
             <CloudUpload className="w-4 h-4"/>
             {synced ? 'Tersimpan Online' : 'Kirim Ke Database'}
          </button>
        </div>
      </div>

      <div className="card shadow-md border-0 bg-white overflow-hidden">
        {/* Header Toolbar */}
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
          <div className="font-semibold text-gray-700 capitalize">
            {formattedDateString}
          </div>
          <div className="flex items-center gap-2 text-sm">
             {!synced && (
               <span className="flex items-center gap-1.5 text-warning-600 bg-warning-50 px-2 py-1 rounded-md font-medium">
                Ada Perubahan (Belum Terkirim)
              </span>
             )}
          </div>
        </div>

        {/* Data Grid */}
        <div className="overflow-x-auto">
          {loadingSantri ? (
            <div className="p-12 text-center text-gray-500">Memuat Data Master Santri...</div>
          ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider w-16">No</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider min-w-[200px] sticky left-0 bg-gray-50">Nama Santri</th>
                {DAILY_ACTIVITIES.map(act => (
                  <th key={act.id} scope="col" className="px-2 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider w-16" title={act.label}>
                    {act.id}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {santriList.map((santri) => (
                <tr key={santri.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{santri.no}</td>
                  <td className="px-6 py-4 whitespace-nowrap sticky left-0 bg-white/90 backdrop-blur-sm shadow-[1px_0_0_0_#f3f4f6] group">
                    <button 
                      onClick={() => setTargetBulkSantri(santri)}
                      className="text-sm font-semibold text-gray-900 group-hover:text-primary-600 text-left transition-colors flex items-center gap-1 w-full outline-none"
                      title="Klik untuk ubah status kegiatan dalam sehari"
                    >
                      {santri.name}
                      <span className="opacity-0 group-hover:opacity-100 text-[10px] bg-primary-100 text-primary-700 px-1.5 py-0.5 rounded font-bold transition-opacity ml-2">Sapu Jagat</span>
                    </button>
                  </td>
                  {DAILY_ACTIVITIES.map(act => {
                    // Default logic: If memory has data, map it. Otherwise map 'V'.
                    const storedStatus = attendance?.[santri.id]?.[act.id];
                    const currentStatus = storedStatus !== undefined ? storedStatus : 'V';
                    
                    return (
                      <td key={`${santri.id}-${act.id}`} className="px-2 py-3 text-center whitespace-nowrap">
                        <div className="flex justify-center">
                          <AttendanceCell 
                            status={currentStatus} 
                            onChange={(val) => handleCellChange(santri.id, act.id, val)} 
                          />
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          )}
        </div>
        
        {/* Legend */}
        <div className="px-6 py-4 bg-gray-50 text-xs text-gray-500 border-t border-gray-100 flex flex-wrap gap-4 items-center">
          <span className="font-semibold text-gray-700">Keterangan:</span>
          {DAILY_ACTIVITIES.slice(0, 5).map(act => (
             <div key={act.id} className="flex items-center gap-1.5"><b className="text-gray-800">{act.id}</b> = {act.label}</div>
          ))} 
          <span className="text-gray-400">... (Hover tabel atas untuk lebih lengkapnya)</span>
        </div>
      </div>

      <BulkActionModal 
        isOpen={!!targetBulkSantri} 
        santri={targetBulkSantri} 
        onClose={() => setTargetBulkSantri(null)}
        onConfirm={handleBulkApply}
      />
    </div>
  );
}
