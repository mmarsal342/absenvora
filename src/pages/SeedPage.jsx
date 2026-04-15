import React, { useState } from 'react';
import { collection, doc, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import kamars from '../data/kamars.json';
import santridata from '../data/santri.json';

export default function SeedPage() {
  const [loading, setLoading] = useState(false);
  const [log, setLog] = useState('');

  const appendLog = (msg) => {
    setLog((prev) => prev + '\n' + msg);
  };

  const seedDatabase = async () => {
    setLoading(true);
    setLog('Starting seed process...\n- - -');
    try {
      appendLog(`Found ${kamars.length} Kamars. Adding to Firestore...`);
      for (const kamar of kamars) {
        await setDoc(doc(db, 'kamar', kamar.id), kamar);
        appendLog(`✅ Created Kamar: ${kamar.name}`);
      }

      appendLog(`Found ${santridata.length} Santri. Adding to Firestore...`);
      let count = 0;
      for (const santri of santridata) {
        // We use santri.id as the document ID
        await setDoc(doc(db, 'santri', santri.id), santri);
        count++;
        // Log every 20 records so we don't freeze the UI
        if (count % 20 === 0) {
          appendLog(`... Uploaded ${count}/${santridata.length} Santri`);
        }
      }
      
      appendLog(`✅ Successfully seeded all data!`);
    } catch (err) {
      console.error(err);
      appendLog(`❌ Error: ${err.message}`);
    }
    setLoading(false);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6 bg-white shadow-xl rounded-xl mt-8">
      <div>
        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-500 to-red-800">
          Super Admin: Seed Database
        </h1>
        <p className="text-gray-500 mt-2">
          Halaman ini khusus untuk mengeksekusi sinkronisasi file Excel (yg diekstrak jadi JSON) 
          dimasukan paksa ke dalam Firestore sebagai Master Data.
        </p>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded-lg text-sm">
        <b>Peringatan:</b> Menekan tombol di bawah akan me-replace data master yang ada di Firestore jika UUID-nya sama.
      </div>

      <button
        onClick={seedDatabase}
        disabled={loading}
        className="btn text-white bg-red-600 hover:bg-red-700 w-full p-4 font-bold disabled:opacity-50"
      >
        {loading ? 'Sedang Mengirim ke Firebase (Harap Tunggu)...' : 'MULAI MIGRASI DATA SANTRI & KAMAR'}
      </button>

      {log && (
        <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-auto max-h-64 text-sm font-mono whitespace-pre-wrap">
          {log}
        </pre>
      )}
    </div>
  );
}
