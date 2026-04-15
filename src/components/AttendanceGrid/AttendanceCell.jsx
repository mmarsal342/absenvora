import React from 'react';
import clsx from 'clsx';

const STATUSES = ['V', '-', 'α', 'S', 'TL'];

const STATUS_CONFIG = {
  'V': { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-200' },
  '-': { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-200' },
  'α': { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200' },
  'S': { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200' },
  'TL': { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-200' },
  'empty': { bg: 'bg-gray-50', text: 'text-gray-400', border: 'border-gray-200' }
};

export default function AttendanceCell({ 
  status, 
  onChange,
  disabled = false
}) {
  const handleClick = () => {
    if (disabled) return;
    
    // Cycle logic: Empty -> V -> - -> α -> S -> TL -> Empty (null)
    let nextStatus = 'V';
    if (status) {
      const idx = STATUSES.indexOf(status);
      if (idx === STATUSES.length - 1) {
        nextStatus = null; // reset
      } else {
        nextStatus = STATUSES[idx + 1];
      }
    }
    
    onChange(nextStatus);
  };

  const config = status ? STATUS_CONFIG[status] : STATUS_CONFIG['empty'];
  const displayValue = status || '';

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      className={clsx(
        "w-10 h-10 md:w-11 md:h-11 rounded-md border font-bold text-sm sm:text-base transition-all duration-200 select-none flex items-center justify-center",
        config.bg, 
        config.text, 
        config.border,
        !disabled && "hover:shadow-md hover:scale-105 active:scale-95 cursor-pointer",
        disabled && "opacity-50 cursor-not-allowed"
      )}
      title="Klik untuk mengubah status presensi"
    >
      {displayValue}
    </button>
  );
}
