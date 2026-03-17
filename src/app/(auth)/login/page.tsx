'use client';

import { useActionState } from 'react';
import { login, loginAsGuest } from './actions';

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(login, null);
  const [guestState, guestAction, guestIsPending] = useActionState(loginAsGuest, null);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="w-full max-w-md p-8 bg-white rounded-xl shadow-sm border border-slate-100">
        <h2 className="text-2xl font-bold text-center text-slate-800 mb-2">Login</h2>
        <p className="text-center text-slate-500 mb-8">Sistem Informasi UKS</p>
        
        {(state?.error || guestState?.error) && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
            {state?.error || guestState?.error}
          </div>
        )}

        <form action={formAction} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="email">Email</label>
            <input 
              id="email"
              name="email"
              type="email" 
              required
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
              placeholder="admin@sekolah.id" 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="password">Password</label>
            <input 
              id="password"
              name="password"
              type="password" 
              required
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
              placeholder="••••••••" 
            />
          </div>
          <button 
            type="submit" 
            disabled={isPending || guestIsPending}
            className="w-full bg-blue-600 text-white font-medium py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending ? 'Memproses...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-slate-100">
          <form action={guestAction}>
            <button 
              type="submit"
              disabled={isPending || guestIsPending}
              className="w-full bg-amber-50 text-amber-600 border border-amber-200 font-medium py-2 rounded-lg hover:bg-amber-100 transition disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
            >
              {guestIsPending ? 'Memproses...' : 'Masuk sebagai Tamu'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-slate-500 mt-6">
          Belum punya akun? <a href="/register" className="text-blue-600 hover:underline">Daftar di sini</a>
        </p>
      </div>
    </div>
  );
}
