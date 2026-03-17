'use client';

import { useActionState } from 'react';
import { createMedicine } from './actions';
import { Pill, Tag, Package, AlertCircle, Calendar, FileText } from 'lucide-react';

export function MedicineFormClient() {
  const [state, formAction, isPending] = useActionState(createMedicine, null);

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
          <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
            <Pill size={16} className="text-blue-500" />
            Nama Obat *
          </label>
          <input 
            type="text" 
            name="name" 
            required 
            placeholder="Contoh: Paracetamol 500mg"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
            <Tag size={16} className="text-blue-500" />
            Kategori *
          </label>
          <select 
            name="category" 
            required 
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">Pilih Kategori</option>
            <option value="Obat Ringan">Obat Ringan</option>
            <option value="Obat Keras">Obat Keras</option>
            <option value="Peralatan Medis">Peralatan Medis</option>
            <option value="Salep/Topikal">Salep/Topikal</option>
            <option value="Cair/Sirup">Cair/Sirup</option>
            <option value="Lainnya">Lainnya</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
            <Package size={16} className="text-blue-500" />
            Satuan *
          </label>
          <input 
            type="text" 
            name="unit" 
            required 
            placeholder="Contoh: Tablet, Botol, Strip"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Stok Awal *</label>
          <input 
            type="number" 
            name="stock" 
            required 
            min="0"
            placeholder="0"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Batas Minimal Stok *</label>
          <input 
            type="number" 
            name="min_threshold" 
            required 
            min="1"
            placeholder="5"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
            <Calendar size={16} className="text-orange-500" />
            Tanggal Kedaluwarsa
          </label>
          <input 
            type="date" 
            name="expiry_date" 
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
            <FileText size={16} className="text-slate-400" />
            Deskripsi / Catatan
          </label>
          <textarea 
            name="description" 
            rows={3}
            placeholder="Informasi penggunaan atau penyimpanan obat"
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
          {isPending ? 'Menyimpan...' : 'Tambah Obat'}
        </button>
      </div>
    </form>
  );
}
