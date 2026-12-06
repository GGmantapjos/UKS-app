'use client';

import { useActionState } from 'react';
import { confirmReferral } from './actions';

export default function ConfirmForm({ token }: { token: string }) {
  const boundAction = confirmReferral.bind(null, token);
  const [state, formAction, isPending] = useActionState(boundAction, null);

  if (state?.success) {
    return (
      <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 text-center">
        <div className="text-3xl mb-2">✅</div>
        <h3 className="font-bold text-emerald-700 text-lg">Terima Kasih!</h3>
        <p className="text-sm text-emerald-600 mt-1">
          Konfirmasi Anda telah berhasil dicatat. Petugas UKS akan menindaklanjuti.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="font-semibold text-slate-800 mb-2">Konfirmasi Penerimaan Informasi</h3>
      <p className="text-sm text-slate-500 mb-4">
        Dengan mengkonfirmasi, Anda menyatakan telah menerima informasi bahwa putra/putri Anda dirujuk ke fasilitas kesehatan.
      </p>

      {state?.error && (
        <div className="mb-3 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-100">{state.error}</div>
      )}

      <form action={formAction} className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Nama Orang Tua/Wali *</label>
          <input
            name="parent_name"
            type="text"
            required
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Masukkan nama lengkap"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Pesan (opsional)</label>
          <textarea
            name="message"
            rows={2}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            placeholder="Pesan untuk petugas UKS..."
          />
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg font-medium text-sm transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? 'Mengirim...' : 'Saya Konfirmasi Telah Menerima Informasi'}
        </button>
      </form>
    </div>
  );
}
