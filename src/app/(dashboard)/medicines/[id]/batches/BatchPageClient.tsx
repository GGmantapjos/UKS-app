'use client';

import { useActionState } from 'react';
import { addBatch } from './actions';
import Link from 'next/link';
import { ArrowLeft, Plus } from 'lucide-react';

export default function BatchPageClient({ medicineId, medicineName }: { medicineId: string; medicineName: string }) {
  const boundAction = addBatch.bind(null, medicineId);
  const [state, formAction, isPending] = useActionState(boundAction, null);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Link href={`/medicines/${medicineId}`} className="p-2 bg-white rounded-lg shadow-sm border border-slate-100 hover:bg-slate-50 transition">
          <ArrowLeft size={20} className="text-slate-600" />
        </Link>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Tambah Batch Baru</h2>
          <p className="text-slate-500 text-sm">{medicineName}</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        {state?.error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-100">{state.error}</div>
        )}
        {state?.success && (
          <div className="mb-4 p-3 bg-emerald-50 text-emerald-700 text-sm rounded-lg border border-emerald-100">
            Batch berhasil ditambahkan! Stok obat otomatis ter-update.
          </div>
        )}

        <form action={formAction} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">No. Lot/Batch</label>
              <input
                name="lot_number"
                type="text"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Contoh: LOT-2026-001"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Jumlah *</label>
              <input
                name="quantity"
                type="number"
                min="1"
                required
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Tanggal Kedaluwarsa *</label>
              <input
                name="expiry_date"
                type="date"
                required
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Tanggal Diterima</label>
              <input
                name="received_at"
                type="date"
                defaultValue={new Date().toISOString().split('T')[0]}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Catatan</label>
            <textarea
              name="notes"
              rows={2}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="Catatan opsional..."
            />
          </div>
          <button
            type="submit"
            disabled={isPending}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg font-medium text-sm transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Plus size={16} />
            {isPending ? 'Menyimpan...' : 'Tambah Batch'}
          </button>
        </form>
      </div>
    </div>
  );
}
