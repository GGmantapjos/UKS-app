'use client';

import { useActionState } from 'react';
import { createVisit } from './actions';
import { Activity, Thermometer, Pill, AlertCircle, MessageCircle, ExternalLink } from 'lucide-react';
import Link from 'next/link';

export function VisitFormClient({ 
  students, 
  medicines 
}: { 
  students: any[], 
  medicines: any[] 
}) {
  const [state, formAction, isPending] = useActionState(createVisit, null);

  // If referral notification is available, show success + WA link
  if (state?.success && state?.referred) {
    return (
      <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-100 text-center">
        <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <MessageCircle size={40} />
        </div>
        
        <h3 className="text-xl font-bold text-slate-800 mb-2">Kunjungan Berhasil Disimpan!</h3>
        <p className="text-slate-500 mb-6">
          Siswa <strong>{state.studentName}</strong> telah dirujuk ke RS/Puskesmas.<br />
          Kirim pemberitahuan ke orang tua/wali melalui WhatsApp:
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-6">
          <a
            href={state.waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 px-6 rounded-lg flex items-center justify-center gap-2 transition shadow-sm"
          >
            <MessageCircle size={20} />
            Kirim via WhatsApp
            <ExternalLink size={14} />
          </a>
          <Link
            href="/visits"
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium py-3 px-6 rounded-lg transition"
          >
            Kembali ke Daftar Kunjungan
          </Link>
        </div>

        <p className="text-xs text-slate-400">
          Klik tombol WhatsApp di atas untuk membuka WhatsApp dengan pesan otomatis yang telah disiapkan.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-6">
      {state?.error && (
        <div className="p-4 bg-red-50 text-red-700 rounded-lg flex items-center gap-3 border border-red-100">
          <AlertCircle size={20} />
          <p>{state.error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1">Cari Siswa *</label>
          <select 
            name="student_id" 
            required 
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            defaultValue=""
          >
            <option value="" disabled>Pilih siswa berdasarkan nama / kelas...</option>
            {students.map(s => (
              <option key={s.id} value={s.id}>{s.name} - Kelas {s.class} ({s.nisn})</option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
            <Activity size={16} className="text-blue-500" />
            Keluhan Utama *
          </label>
          <input 
            type="text" 
            name="complaint" 
            required 
            placeholder="Contoh: Pusing dan mual setelah olahraga"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
           <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
            <Thermometer size={16} className="text-orange-500" />
            Suhu Tubuh (°C)
          </label>
          <input 
            type="number" 
            name="temperature" 
            step="0.1"
            placeholder="36.5"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
           <label className="block text-sm font-medium text-slate-700 mb-1">Status Kunjungan *</label>
           <select 
            name="status" 
            required 
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            defaultValue="handled"
          >
            <option value="handled">Selesai (Tertangani)</option>
            <option value="pending">Sedang Dirawat di UKS</option>
            <option value="referred">Dirujuk ke RS/Puskesmas</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1">Diagnosis Singkat</label>
          <input 
            type="text" 
            name="diagnosis" 
            placeholder="Contoh: Gejala dehidrasi ringan"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1">Tindakan / Penanganan</label>
          <textarea 
            name="action_taken" 
            rows={2}
            placeholder="Contoh: Diberi minum hangat, istirahat 30 menit"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>

        <div className="md:col-span-2 bg-slate-50 p-4 rounded-xl border border-slate-100">
           <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
            <Pill size={16} className="text-emerald-500" />
            Pemberian Obat (Opsional)
          </label>
          <p className="text-xs text-slate-500 mb-3">Memilih obat otomatis mengurangi stok sebanyak 1 satuan.</p>
          <select 
            name="medicine_id" 
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            defaultValue=""
          >
            <option value="">-- Tidak Ada Obat Diberikan --</option>
            {medicines.map(m => (
              <option key={m.id} value={m.id}>{m.name} (Sisa stok: {m.stock})</option>
            ))}
          </select>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 flex justify-end">
        <button 
          type="submit" 
          disabled={isPending}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? 'Menyimpan...' : 'Simpan Kunjungan'}
        </button>
      </div>
    </form>
  );
}

