'use client';

import { useActionState } from 'react';
import { updateVisit } from './actions';
import Link from 'next/link';
import { ArrowLeft, AlertCircle, Thermometer, Activity, ClipboardList } from 'lucide-react';

interface Visit {
  id: string;
  complaint: string;
  diagnosis: string | null;
  action_taken: string | null;
  status: string;
  temperature: number | null;
  students: { name: string; class: string } | null;
}

const statusLabels: Record<string, string> = {
  pending: 'Dirawat',
  handled: 'Selesai',
  referred: 'Dirujuk',
};

export default function EditVisitForm({ visit }: { visit: Visit }) {
  const updateVisitWithId = updateVisit.bind(null, visit.id);
  const [state, formAction, isPending] = useActionState(updateVisitWithId, null);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Link
          href="/visits"
          className="p-2 bg-white rounded-lg shadow-sm border border-slate-100 hover:bg-slate-50 transition"
        >
          <ArrowLeft size={20} className="text-slate-600" />
        </Link>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Edit Kunjungan</h2>
          {visit.students && (
            <p className="text-slate-500 text-sm mt-0.5">
              {visit.students.name} &bull; Kelas {visit.students.class}
            </p>
          )}
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        {state?.error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 flex items-center gap-2">
            <AlertCircle size={16} />
            {state.error}
          </div>
        )}

        <form action={formAction} className="space-y-5">
          {/* Complaint */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
              <Activity size={16} className="text-blue-500" />
              Keluhan *
            </label>
            <textarea
              name="complaint"
              required
              rows={3}
              defaultValue={visit.complaint}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          {/* Temperature */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
              <Thermometer size={16} className="text-orange-500" />
              Suhu Tubuh (°C) - Opsional
            </label>
            <input
              type="number"
              name="temperature"
              step="0.1"
              defaultValue={visit.temperature ?? ''}
              placeholder="36.5"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Diagnosis */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Diagnosis - Opsional
            </label>
            <input
              type="text"
              name="diagnosis"
              defaultValue={visit.diagnosis ?? ''}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Action Taken */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
              <ClipboardList size={16} className="text-emerald-500" />
              Tindakan - Opsional
            </label>
            <textarea
              name="action_taken"
              rows={2}
              defaultValue={visit.action_taken ?? ''}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Status *</label>
            <select
              name="status"
              required
              defaultValue={visit.status}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              {Object.entries(statusLabels).map(([val, label]) => (
                <option key={val} value={val}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-4 border-t border-slate-100 flex gap-3 justify-end">
            <Link
              href="/visits"
              className="px-4 py-2 text-sm text-slate-600 font-medium border border-slate-200 rounded-lg hover:bg-slate-50 transition"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={isPending}
              className="px-6 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPending ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
