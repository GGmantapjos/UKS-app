'use client';

import { useActionState } from 'react';
import { createStudent } from './actions';
import { User, IdCard, Phone, AlertCircle, Heart } from 'lucide-react';

export function StudentFormClient() {
  const [state, formAction, isPending] = useActionState(createStudent, null);

  return (
    <form action={formAction} className="space-y-6">
      {state?.error && (
        <div className="p-4 bg-red-50 text-red-700 rounded-lg flex items-center gap-3 border border-red-100">
          <AlertCircle size={20} />
          <p>{state.error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
            <IdCard size={16} className="text-blue-500" />
            NISN *
          </label>
          <input 
            type="text" 
            name="nisn" 
            required 
            placeholder="Nomor Induk Siswa Nasional"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
           <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
            <User size={16} className="text-blue-500" />
            Nama Lengkap *
          </label>
          <input 
            type="text" 
            name="name" 
            required 
            placeholder="Nama lengkap siswa"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Kelas *</label>
          <input 
            type="text" 
            name="class" 
            required 
            placeholder="Contoh: X IPA 1"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Jenis Kelamin *</label>
          <select 
            name="gender" 
            required 
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">Pilih Jenis Kelamin</option>
            <option value="L">Laki-laki</option>
            <option value="P">Perempuan</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Tanggal Lahir *</label>
          <input 
            type="date" 
            name="date_of_birth" 
            required 
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Golongan Darah</label>
          <select 
            name="blood_type" 
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">Pilih Gol. Darah</option>
            <option value="A">A</option>
            <option value="B">B</option>
            <option value="AB">AB</option>
            <option value="O">O</option>
          </select>
        </div>

        <div className="md:col-span-2">
           <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
            <Heart size={16} className="text-red-500" />
            Alergi
          </label>
          <input 
            type="text" 
            name="allergies" 
            placeholder="Contoh: Kacang, Dingin, Seafood (Kosongkan jika tidak ada)"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1">Riwayat Medis</label>
          <textarea 
            name="medical_history" 
            rows={2}
            placeholder="Contoh: Riwayat asma, Pernah operasi usus buntu"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
            <Phone size={16} className="text-blue-500" />
            No HP Orang Tua (WA) *
          </label>
          <input 
            type="text" 
            name="parent_phone" 
            required
            placeholder="Contoh: 081234567890"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
            <AlertCircle size={16} className="text-emerald-500" />
            Kontak Darurat Alternatif
          </label>
          <input 
            type="text" 
            name="emergency_contact" 
            placeholder="Nama & Nomor HP Alternatif"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1">Catatan Tambahan</label>
          <textarea 
            name="notes" 
            rows={2}
            placeholder="Informasi penting lainnya mengenai siswa"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 flex justify-end">
        <button 
          type="submit" 
          disabled={isPending}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? 'Menyimpan...' : 'Tambah Siswa'}
        </button>
      </div>
    </form>
  );
}
