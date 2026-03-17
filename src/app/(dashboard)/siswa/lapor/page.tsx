'use client';

import { useActionState } from 'react';
import { submitComplaint } from './actions';
import { AlertCircle, CheckCircle, Thermometer, Activity, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function LaporKeluhanPage() {
  const [state, formAction, isPending] = useActionState(submitComplaint, null);

  if (state?.success) {
    return (
      <div className="max-w-lg mx-auto">
        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-100 text-center">
          <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={40} />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">Laporan Terkirim!</h3>
          <p className="text-slate-500 mb-6">
            Keluhan Anda telah dicatat oleh sistem. Petugas UKS akan segera menghubungi Anda.
          </p>
          <Link
            href="/siswa"
            className="bg-rose-600 hover:bg-rose-700 text-white font-medium py-2.5 px-6 rounded-lg inline-flex items-center gap-2 transition"
          >
            <ArrowLeft size={18} />
            Kembali ke Portal
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/siswa" className="p-2 bg-white rounded-lg shadow-sm border border-slate-100 hover:bg-slate-50 transition">
          <ArrowLeft size={20} className="text-slate-600" />
        </Link>
        <h2 className="text-2xl font-bold text-slate-800">Lapor Keluhan Sakit</h2>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        {state?.error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 flex items-center gap-2">
            <AlertCircle size={16} />
            {state.error}
          </div>
        )}

        <form action={formAction} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
              <Activity size={16} className="text-rose-500" />
              Apa yang Anda rasakan? *
            </label>
            <textarea
              name="complaint"
              required
              rows={3}
              placeholder="Contoh: Pusing sejak pagi, mual setelah olahraga..."
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
              <Thermometer size={16} className="text-orange-500" />
              Suhu Tubuh (°C) - Opsional
            </label>
            <input
              type="number"
              name="temperature"
              step="0.1"
              placeholder="36.5"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Sudah berapa lama? - Opsional
            </label>
            <input
              type="text"
              name="duration"
              placeholder="Contoh: Sejak tadi pagi, 2 jam yang lalu, dll"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div className="pt-4 border-t border-slate-100">
            <button
              type="submit"
              disabled={isPending}
              className="w-full bg-rose-600 hover:bg-rose-700 text-white font-medium py-2.5 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPending ? 'Mengirim...' : 'Kirim Laporan'}
            </button>
            <p className="text-xs text-slate-400 mt-2 text-center">
              Laporan ini akan diterima oleh petugas UKS dan dicatat di sistem.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
