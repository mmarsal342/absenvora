import React from 'react';
import { X } from 'lucide-react';

export default function BulkActionModal({ isOpen, santri, onClose, onConfirm }) {
  if (!isOpen || !santri) return null;

  const STATUS_CONFIG = [
    { value: 'V', label: 'Hadir Penuh (V)', color: 'bg-green-100 text-green-700 hover:bg-green-200 border-green-200' },
    { value: '-', label: 'Izin Seharian (-)', color: 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200 border-yellow-200' },
    { value: 'α', label: 'Alpa Seharian (α)', color: 'bg-red-100 text-red-700 hover:bg-red-200 border-red-200' },
    { value: 'S', label: 'Sakit Seharian (S)', color: 'bg-orange-100 text-orange-700 hover:bg-orange-200 border-orange-200' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
        
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <h3 className="text-lg font-bold text-gray-900">Set Status Seharian</h3>
          <button onClick={onClose} className="p-1 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-6">
          <p className="text-sm text-gray-500 mb-4">
            Ubah seluruh kolom kegiatan untuk <b className="text-gray-900">{santri.name}</b> hari ini menjadi:
          </p>

          <div className="space-y-3">
            {STATUS_CONFIG.map((status) => (
              <button
                key={status.value}
                onClick={() => {
                  onConfirm(status.value);
                  onClose();
                }}
                className={`w-full flex items-center justify-center py-3 px-4 border rounded-xl font-bold transition-all shadow-sm active:scale-95 ${status.color}`}
              >
                {status.label}
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
