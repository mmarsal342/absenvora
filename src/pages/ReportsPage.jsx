import React, { useState, useEffect } from 'react';
import { format, subDays, startOfWeek, endOfWeek } from 'date-fns';
import { id } from 'date-fns/locale';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../services/firebase';
import { DAILY_ACTIVITIES } from '../data/activities';
import kamarsList from '../data/kamars.json';
import { Calendar, Download, Search, FileText, Loader2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export default function ReportsPage() {
  const [selectedKamar, setSelectedKamar] = useState('');
  const [startDate, setStartDate] = useState(format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(endOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd'));
  
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    if (!selectedKamar || !startDate || !endDate) return;
    
    setLoading(true);
    try {
      // 1. Fetch all santris in kamar
      const sQuery = query(collection(db, 'santri'), where('kamarId', '==', selectedKamar));
      const sSnapshot = await getDocs(sQuery);
      let santris = sSnapshot.docs.map(d => d.data());
      santris.sort((a,b) => a.no - b.no);
      
      // 2. Fetch attendance within date range (Fetch all for Kamar, filter locally to avoid Firebase Composite Index requirement)
      const attQuery = query(
        collection(db, 'attendance'),
        where('kamarId', '==', selectedKamar)
      );
      const attSnapshot = await getDocs(attQuery);
      
      const attendanceRecords = attSnapshot.docs
        .map(d => d.data())
        .filter(d => d.date >= startDate && d.date <= endDate);

      // 3. Aggregate Data
      // Determine total possible activities = length of days * DAILY_ACTIVITIES.length
      // To simplify, let's just count days present in the query + fill blanks for expected days.
      // Easiest is to diff days. 
      const start = new Date(startDate);
      const end = new Date(endDate);
      const daysDiff = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
      const totalPossiblePerActivity = daysDiff > 0 ? daysDiff : 1;
      const maxScore = totalPossiblePerActivity * DAILY_ACTIVITIES.length;

      const results = santris.map(santri => {
        let vCount = 0;
        let sCount = 0;
        let aCount = 0;
        let iCount = 0;
        
        // Find all records for this santri
        const sRecords = attendanceRecords.filter(r => r.santriId === santri.id);
        
        sRecords.forEach(record => {
          // record.activities is { "S": "V", "A": "-", ... }
          // If a record exists but activities missing, we assumed it was 'V' implicitly in MVP.
          DAILY_ACTIVITIES.forEach(act => {
             const status = record.activities?.[act.id] || 'V';
             if (status === 'V') vCount++;
             if (status === 'S') sCount++;
             if (status === 'α') aCount++;
             if (status === '-') iCount++;
          });
        });

        // Implicit presence for days NOT in records? 
        // Standard MVP assumes if date is missing from Firebase, they did not sync it yet.
        // We will only calculate percentages based on SYNCHRONIZED data maxScore.
        const percentage = maxScore > 0 ? Math.round((vCount / maxScore) * 100) : 0;

        let statusColor = 'text-green-600 bg-green-50';
        if (percentage < 70) statusColor = 'text-red-600 bg-red-50';
        else if (percentage < 90) statusColor = 'text-yellow-600 bg-yellow-50';

        return {
          ...santri,
          vCount, sCount, aCount, iCount,
          percentage,
          statusColor
        };
      });

      setReportData(results);
    } catch (err) {
      console.error('Failed to generate report:', err);
      alert('Gagal mengambil data laporan. Pastikan koneksi internet aktif.');
    } finally {
      setLoading(false);
    }
  };

  const handleExcelDownload = () => {
    if (!reportData.length) return;
    const worksheetData = reportData.map(r => ({
      'No': r.no,
      'Nama Santri': r.name,
      'Hadir (V)': r.vCount,
      'Sakit (S)': r.sCount,
      'Alpa (α)': r.aCount,
      'Izin (-)': r.iCount,
      'Persentase Kehadiran': `${r.percentage}%`
    }));
    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan");
    XLSX.writeFile(workbook, `Laporan_Absen_${selectedKamar}_${startDate}_${endDate}.xlsx`);
  };

  const handlePDFDownload = () => {
     if (!reportData.length) return;
     const doc = new jsPDF();
     doc.setFontSize(16);
     doc.text(`Laporan Absen Kamar: ${selectedKamar.toUpperCase()}`, 14, 15);
     doc.setFontSize(11);
     doc.text(`Periode: ${startDate} s/d ${endDate}`, 14, 22);
     
     const tableColumn = ["No", "Nama Santri", "Hadir (V)", "Sakit", "Alpa", "Izin", "Rata-Rata"];
     const tableRows = [];

     reportData.forEach(r => {
       tableRows.push([
         r.no, r.name, r.vCount, r.sCount, r.aCount, r.iCount, `${r.percentage}%`
       ]);
     });

     doc.autoTable({
       head: [tableColumn],
       body: tableRows,
       startY: 30,
       theme: 'grid',
       styles: { fontSize: 9 },
       headStyles: { fillColor: [37, 99, 235] } // Tailwind primary-600
     });

     doc.save(`Laporan_Absen_${selectedKamar}_${startDate}_${endDate}.pdf`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Statistik & Laporan</h1>
          <p className="text-gray-500 text-sm mt-1">Buat report mingguan / bulanan per kamar</p>
        </div>
      </div>

      <div className="card p-6 border border-gray-100 bg-white shadow-sm flex flex-col md:flex-row gap-4 items-end">
        <div className="flex-1 w-full relative">
          <label className="block text-sm font-semibold text-gray-700 mb-1">Pilih Kamar</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Search className="w-4 h-4"/>
            </div>
            <select
              value={selectedKamar}
              onChange={e => setSelectedKamar(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-primary-500 focus:border-primary-500 appearance-none font-medium"
            >
              <option value="" disabled>-- Pilih Kamar --</option>
              {kamarsList.map(k => <option key={k.id} value={k.id}>{k.name}</option>)}
            </select>
          </div>
        </div>

        <div className="flex-1 w-full">
          <label className="block text-sm font-semibold text-gray-700 mb-1">Tanggal Mulai</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Calendar className="w-4 h-4"/>
            </div>
            <input 
               type="date" 
               value={startDate} 
               onChange={e => setStartDate(e.target.value)}
               className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-primary-500 focus:border-primary-500" 
            />
          </div>
        </div>

        <div className="flex-1 w-full">
          <label className="block text-sm font-semibold text-gray-700 mb-1">Tanggal Akhir</label>
           <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Calendar className="w-4 h-4"/>
            </div>
            <input 
               type="date" 
               value={endDate} 
               onChange={e => setEndDate(e.target.value)}
               className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-primary-500 focus:border-primary-500" 
            />
          </div>
        </div>

        <button 
           onClick={fetchReport}
           disabled={loading || !selectedKamar}
           className="btn btn-primary h-[38px] px-6 disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Tarik Data'}
        </button>
      </div>

      {reportData.length > 0 && (
        <div className="card shadow-md border-0 bg-white overflow-hidden">
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-700">Hasil Laporan</h3>
            <div className="flex gap-2">
               <button onClick={handleExcelDownload} className="text-sm flex items-center gap-2 bg-green-50 text-green-700 px-3 py-1.5 rounded-lg font-semibold hover:bg-green-100 transition-colors">
                 <Download className="w-4 h-4"/> Excel
               </button>
               <button onClick={handlePDFDownload} className="text-sm flex items-center gap-2 bg-red-50 text-red-700 px-3 py-1.5 rounded-lg font-semibold hover:bg-red-100 transition-colors">
                 <FileText className="w-4 h-4"/> PDF
               </button>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider w-16">No</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Nama Santri</th>
                  <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Hadir (V)</th>
                  <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Sakit (S)</th>
                  <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Alpa (α)</th>
                  <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Izin (-)</th>
                  <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Kesehatan Absen</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {reportData.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{row.no}</td>
                    <td className="px-6 py-4 whitespace-nowrap"><div className="text-sm font-semibold text-gray-900">{row.name}</div></td>
                    <td className="px-4 py-4 whitespace-nowrap text-center text-sm font-medium text-green-600">{row.vCount}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-center text-sm font-medium text-orange-600">{row.sCount}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-center text-sm font-medium text-red-600">{row.aCount}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-center text-sm font-medium text-yellow-600">{row.iCount}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${row.statusColor}`}>
                        {row.percentage}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
