'use client';

import { useActionState } from 'react';
import { addReferralFollowup } from './actions';

const STATUS_OPTIONS = [
  { value: 'picked_up', label: 'Sudah Dijemput' },
  { value: 'at_hospital', label: 'Di RS/Puskesmas' },
  { value: 'result_received', label: 'Hasil Diterima' },
  { value: 'closed', label: 'Selesai/Ditutup' },
];

export default function ReferralActions({ visitId, currentStatus }: { visitId: string; currentStatus: string }) {
  const boundAction = addReferralFollowup.bind(null, visitId);
  const [state, formAction, isPending] = useActionState(boundAction, null);

  // Filter options to only show statuses that come after current
  const statusOrder = ['waiting_pickup', 'picked_up', 'at_hospital', 'result_received', 'closed'];
  const currentIdx = statusOrder.indexOf(currentStatus);
  const availableStatuses = STATUS_OPTIONS.filter(s => statusOrder.indexOf(s.value) > currentIdx);

  return (
    <div className="border-t border-slate-100 pt-4">
      <h4 className="text-sm font-semibold text-slate-700 mb-3">Tambah Update Rujukan</h4>

      {state?.error && (
        <div className="mb-3 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-100">{state.error}</div>
      )}
      {state?.success && (
        <div className="mb-3 p-3 bg-emerald-50 text-emerald-700 text-sm rounded-lg border border-emerald-100">Update berhasil disimpan.</div>
      )}

      <form action={formAction} className="space-y-3">
        <div>
          <label className="block text-sm text-slate-600 mb-1">Status Baru</label>
          <select
            name="status"
            required
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {availableStatuses.map(s => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-slate-600 mb-1">Nama RS/Klinik (opsional)</label>
          <input
            name="hospital_name"
            type="text"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Contoh: RS ABC"
          />
        </div>
        <div>
          <label className="block text-sm text-slate-600 mb-1">Diagnosis RS (opsional)</label>
          <input
            name="hospital_diagnosis"
            type="text"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm text-slate-600 mb-1">Catatan</label>
          <textarea
            name="follow_up_notes"
            rows={2}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            placeholder="Catatan tambahan..."
          />
        </div>
        <button
          type="submit"
          disabled={isPending || availableStatuses.length === 0}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? 'Menyimpan...' : 'Simpan Update'}
        </button>
      </form>
    </div>
  );
}
