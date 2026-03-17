// Deployment Instructions:
// 1. Go to Google Sheets, create a new spreadsheet named "UKS Backup"
// 2. Go to Extensions > Apps Script
// 3. Paste this code
// 4. Click Deploy > New deployment
// 5. Select type "Web app"
// 6. Execute as: Me
// 7. Who has access: Anyone
// 8. Copy the Web app URL and put it in .env.local as GOOGLE_SCRIPT_URL=url

function doPost(e) {
  try {
    if (typeof e !== 'undefined' && e.postData && e.postData.contents) {
      var data = JSON.parse(e.postData.contents);
      var ss = SpreadsheetApp.getActiveSpreadsheet();
      var summaryRowCounts = { visits: 0, students: 0, medicines: 0 };
      
      // 1. Log Kunjungan
      if (data.visits && data.visits.length > 0) {
        var sheetNameV = 'Log Kunjungan';
        var sheetV = ss.getSheetByName(sheetNameV);
        if (!sheetV) {
          sheetV = ss.insertSheet(sheetNameV);
          sheetV.appendRow(['Waktu Kunjungan', 'Nama Siswa', 'Kelas', 'Keluhan', 'Diagnosis', 'Tindakan', 'Status']);
          sheetV.getRange(1, 1, 1, 7).setFontWeight('bold');
        }
        var rowsToAddV = data.visits.map(function(v) {
          return [v.date || '', v.student_name || '', v.student_class || '', v.complaint || '', v.diagnosis || '', v.action || '', v.status || ''];
        });
        sheetV.getRange(sheetV.getLastRow() + 1, 1, rowsToAddV.length, 7).setValues(rowsToAddV);
        summaryRowCounts.visits = rowsToAddV.length;
      }
      
      // 2. Data Siswa
      if (data.students && data.students.length > 0) {
        var sheetNameS = 'Data Siswa';
        var sheetS = ss.getSheetByName(sheetNameS);
        if (!sheetS) {
          sheetS = ss.insertSheet(sheetNameS);
          sheetS.appendRow(['NISN', 'Nama', 'Kelas', 'Gender', 'Golongan Darah', 'Alergi', 'Histori Medis']);
          sheetS.getRange(1, 1, 1, 7).setFontWeight('bold');
        }
        // Always overwrite student data to keep it fresh instead of appending duplicates:
        // Clear existing data (except header)
        if (sheetS.getLastRow() > 1) {
           sheetS.getRange(2, 1, sheetS.getLastRow() - 1, 7).clearContent();
        }
        var rowsToAddS = data.students.map(function(s) {
          return [s.nisn || '', s.name || '', s.class || '', s.gender || '', s.blood_type || '', s.allergies || '', s.medical_history || ''];
        });
        sheetS.getRange(2, 1, rowsToAddS.length, 7).setValues(rowsToAddS);
        summaryRowCounts.students = rowsToAddS.length;
      }

      // 3. Inventaris Obat
      if (data.medicines && data.medicines.length > 0) {
        var sheetNameM = 'Inventaris Obat';
        var sheetM = ss.getSheetByName(sheetNameM);
        if (!sheetM) {
          sheetM = ss.insertSheet(sheetNameM);
          sheetM.appendRow(['Nama Obat', 'Kategori', 'Stok', 'Satuan', 'Batas Minimal', 'Kedaluwarsa']);
          sheetM.getRange(1, 1, 1, 6).setFontWeight('bold');
        }
        // Overwrite medicine data
        if (sheetM.getLastRow() > 1) {
           sheetM.getRange(2, 1, sheetM.getLastRow() - 1, 6).clearContent();
        }
        var rowsToAddM = data.medicines.map(function(m) {
          return [m.name || '', m.category || '', m.stock || 0, m.unit || '', m.min_threshold || 0, m.expiry_date || ''];
        });
        sheetM.getRange(2, 1, rowsToAddM.length, 6).setValues(rowsToAddM);
        summaryRowCounts.medicines = rowsToAddM.length;
      }
      
      return ContentService.createTextOutput(JSON.stringify({ "success": true, "summary": summaryRowCounts }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    return ContentService.createTextOutput(JSON.stringify({ "error": "No postData found" }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ "error": error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
