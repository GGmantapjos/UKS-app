'use client';

import { useState } from 'react';
import { Database, DownloadCloud, AlertCircle, CheckCircle } from 'lucide-react';

export default function BackupPage() {
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [result, setResult] = useState<{success?: boolean; message?: string; summary?: any} | null>(null);

  const handleBackup = async () => {
    setIsBackingUp(true);
    setResult(null);
    
    try {
      const response = await fetch('/api/backup', {
        method: 'POST',
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setResult({ 
          success: true, 
          message: 'Backup berhasil dikirim ke Google Sheets.',
          summary: data.summary 
        });
      } else {
        setResult({ success: false, message: data.error || 'Terjadi kesalahan saat backup.' });
      }
    } catch (error: any) {
      setResult({ success: false, message: error.message || 'Gagal terhubung ke server.' });
    } finally {
      setIsBackingUp(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Pengaturan Backup</h2>
        <p className="text-slate-500 mt-1">Sinkronisasi data UKS ke Google Spreadsheets</p>
      </div>

      <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-100 mb-8 flex flex-col items-center text-center">
        <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-6">
          <Database size={40} />
        </div>
        
        <h3 className="text-xl font-bold text-slate-800 mb-2">Backup Manual ke Google Sheets</h3>
        <p className="text-slate-500 max-w-md mx-auto mb-8">
          Sistem akan mengumpulkan semua data kunjungan, siswa, dan obat saat ini, lalu mengirimkannya ke Google Spreadsheet yang telah dikonfigurasi.
        </p>

        {result && (
          <div className={`mb-8 p-4 rounded-lg flex flex-col w-full max-w-md text-left ${
            result.success ? 'bg-emerald-50 border border-emerald-100' : 'bg-red-50 border border-red-100'
          }`}>
            <div className={`flex items-center gap-3 ${result.success ? 'text-emerald-700' : 'text-red-700'}`}>
              {result.success ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
              <span className="font-medium text-sm">{result.message}</span>
            </div>
            
            {result.success && result.summary && (
              <div className="mt-3 pt-3 border-t border-emerald-200/50 text-emerald-800 text-sm space-y-1">
                <p>📊 <strong>Berhasil di-backup:</strong></p>
                <ul className="list-disc list-inside ml-1 text-emerald-700">
                  <li>{result.summary.visits || 0} Log Kunjungan</li>
                  <li>{result.summary.students || 0} Data Siswa</li>
                  <li>{result.summary.medicines || 0} Inventaris Obat</li>
                </ul>
              </div>
            )}
          </div>
        )}

        <button 
          onClick={handleBackup}
          disabled={isBackingUp}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-8 rounded-lg flex items-center gap-3 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-sm border-0"
        >
          <DownloadCloud size={20} className={isBackingUp ? "animate-pulse" : ""} />
          {isBackingUp ? 'Memproses Backup...' : 'Mulai Backup Sekarang'}
        </button>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="font-bold text-slate-800 mb-4">Informasi Konfigurasi</h3>
        <div className="space-y-4">
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
            <h4 className="font-semibold text-slate-700 text-sm mb-1">Google Apps Script Webhook URL</h4>
            <p className="text-sm text-slate-500 font-mono break-all">
              Pastikan Anda telah mengisi variabel <code className="bg-slate-200 px-1 py-0.5 rounded text-slate-800">GOOGLE_SCRIPT_URL</code> di environment server Anda.
            </p>
          </div>
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
            <h4 className="font-semibold text-slate-700 text-sm mb-1">Otomatisasi Backup Harian</h4>
            <p className="text-sm text-slate-500">
              Untuk melakukan backup otomatis setiap hari pada pukul 23:59, panggil endpoint <code className="bg-slate-200 px-1 py-0.5 rounded text-slate-800">/api/backup</code> dengan metode POST (contoh: menggunakan Vercel Cron Jobs atau cron-job.org).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
