'use client';

import { useActionState } from 'react';
import { linkStudentToUser } from './actions';
import { Link2 } from 'lucide-react';

export default function LinkStudentForm() {
  const [state, formAction, isPending] = useActionState(linkStudentToUser, null);

  if (state?.success) {
    return (
      <div className="bg-emerald-50 text-emerald-700 p-6 rounded-xl border border-emerald-100 text-center">
        <div className="text-3xl mb-3">✅</div>
        <h3 className="font-bold text-lg mb-1">Berhasil Terhubung</h3>
        <p className="text-sm">Data siswa Anda berhasil dikaitkan. Halaman akan dimuat ulang...</p>
        <script dangerouslySetInnerHTML={{ __html: `setTimeout(() => window.location.reload(), 2000)` }} />
      </div>
    );
  }

  return (
    <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-100 max-w-lg mx-auto">
      <div className="text-center mb-6">
        <div className="h-16 w-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <Link2 size={32} />
        </div>
        <h3 className="text-xl font-bold text-slate-800 mb-2">Hubungkan Data Siswa</h3>
        <p className="text-slate-500 text-sm">
          Akun Anda belum terhubung dengan rekam medis UKS. Masukkan NISN dan Tanggal Lahir untuk memverifikasi identitas Anda.
        </p>
      </div>

      {state?.error && (
        <div className="mb-6 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
          {state.error}
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="nisn">NISN</label>
          <input 
            id="nisn"
            name="nisn"
            type="text" 
            required
            className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
            placeholder="Nomor Induk Siswa Nasional" 
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="date_of_birth">Tanggal Lahir</label>
          <input 
            id="date_of_birth"
            name="date_of_birth"
            type="date" 
            required
            className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
          />
          <p className="text-xs text-slate-500 mt-1">Sesuai dengan yang terdaftar di sekolah.</p>
        </div>

        <button 
          type="submit" 
          disabled={isPending}
          className="w-full mt-4 bg-blue-600 text-white font-medium py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? 'Memverifikasi...' : 'Hubungkan Data'}
        </button>
      </form>
    </div>
  );
}
