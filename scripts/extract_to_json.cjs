const XLSX = require('xlsx');
const fs = require('fs');

const filename = 'Absensi_Kegiatan_Santri_Pewali_kamar__1_.xlsx';

const kamars = [];
const santriData = [];

try {
  const workbook = XLSX.readFile(filename);
  
  workbook.SheetNames.forEach((sheetName, index) => {
    // Skip placeholder sheets like Sheet1
    if (sheetName.toLowerCase().includes('sheet')) return;

    // Create stable Kamar ID
    const kamarId = 'kamar_' + index.toString().padStart(2, '0');
    
    kamars.push({
      id: kamarId,
      name: sheetName,
      // Default walikamar title from sheet Name (e.g., "Ustadzah Ayuni")
      walikamar: sheetName 
    });

    const worksheet = workbook.Sheets[sheetName];
    // Read raw array of arrays
    const rawData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    
    // We found out that student names start heavily around index 6 or 7.
    // NO | NAMA SANTRI | KELAS
    // We loop rows looking for rows where the first item is a number (NO).
    for (let i = 0; i < rawData.length; i++) {
        const row = rawData[i];
        if (row && row.length >= 3 && typeof row[0] === 'number') {
            const no = row[0];
            const name = row[1];
            const kelas = row[2];

            if (name && typeof name === 'string' && name.trim()) {
                santriData.push({
                    id: kamarId + '_santri_' + no.toString().padStart(2, '0'),
                    kamarId: kamarId,
                    no: no,
                    name: name.trim(),
                    kelas: (kelas || '').toString().trim(),
                    isActive: true
                });
            }
        }
    }
  });

  fs.writeFileSync('src/data/kamars.json', JSON.stringify(kamars, null, 2));
  fs.writeFileSync('src/data/santri.json', JSON.stringify(santriData, null, 2));
  
  console.log(`Extraction Success! Extracted ${kamars.length} Kamars and ${santriData.length} Santri.`);
} catch (err) {
  console.error('Error reading excel:', err);
}
