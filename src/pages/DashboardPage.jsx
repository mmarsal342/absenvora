import React, { useState, useEffect } from 'react';
import { useAuth } from '../components/Auth/AuthContext';
import { Users, AlertCircle, CheckCircle2, TrendingUp, NotebookPen, Search } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import kamarsList from '../data/kamars.json';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedKamar, setSelectedKamar] = useState(localStorage.getItem('activeKamar') || '');

  // Handle kamar selection
  const handleSelect = (kamarId) => {
    setSelectedKamar(kamarId);
    localStorage.setItem('activeKamar', kamarId);
  };

  const handleStartAttendance = () => {
    if (!selectedKamar) {
      alert('Pilih kamar terlebih dahulu!');
      return;
    }
    navigate('/attendance');
  };

  const activeKamarName = kamarsList.find(k => k.id === selectedKamar)?.name || 'Pilih Kamar di Bawah';

  return (
    <div className="space-y-6">
      {/* Hero Welcome Unit */}
      <div className="relative overflow-hidden card bg-gradient-to-br from-primary-600 to-primary-800 text-white p-8 sm:p-10 border-0 shadow-lg">
        <div className="absolute right-0 top-0 -mr-20 -mt-20 w-64 h-64 rounded-full bg-white opacity-5"></div>
        <div className="absolute right-32 bottom-0 -mb-20 w-40 h-40 rounded-full bg-white opacity-10"></div>
        
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight mb-2">
              Ahlan Wa Sahlan, {user?.displayName ? user.displayName.split(' ')[0] : 'Ustadzah'}! 👋
            </h1>
            <p className="text-primary-100 max-w-xl text-lg font-medium">
              Silakan pilih kamar Anda hari ini sebelum mulai melakukan presensi harian santri.
            </p>
          </div>
          <div>
            <button
              onClick={handleStartAttendance}
              className="inline-flex items-center gap-2 bg-white text-primary-700 hover:bg-primary-50 px-6 py-3 rounded-xl font-bold transition-all shadow-md hover:shadow-xl transform hover:-translate-y-0.5"
            >
              <NotebookPen className="w-5 h-5" />
              Mulai Absen
            </button>
          </div>
        </div>
      </div>

      {/* Kamar Selection UI */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Pemilihan Kamar</h2>
            <p className="text-sm text-gray-500">Kamar Aktif Saat Ini: <b className="text-primary-600">{activeKamarName}</b></p>
          </div>
          <div className="relative w-full sm:w-64">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <select
              value={selectedKamar}
              onChange={(e) => handleSelect(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-primary-500 focus:border-primary-500 appearance-none font-medium"
            >
              <option value="" disabled>-- Pilih Kamar Anda --</option>
              {kamarsList.map(kamar => (
                <option key={kamar.id} value={kamar.id}>{kamar.name}</option>
              ))}
            </select>
          </div>
        </div>
        
        {/* Placeholder stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 border border-gray-100 rounded-lg bg-gray-50">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Status Offline</h3>
            <p className="text-lg font-bold text-green-600 flex items-center gap-2"><CheckCircle2 className="w-5 h-5"/> Tersimpan Aman</p>
          </div>
          <div className="p-4 border border-gray-100 rounded-lg bg-gray-50">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Backup Terakhir</h3>
            <p className="text-lg font-bold text-gray-900">-</p>
          </div>
        </div>
      </div>

    </div>
  );
}
