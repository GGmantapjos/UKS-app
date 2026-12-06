import { createAdminClient } from '@/lib/supabase/admin';
import { notFound } from 'next/navigation';
import { formatInTimeZone } from 'date-fns-tz';
import { id as localeId } from 'date-fns/locale';
import ConfirmForm from './ConfirmForm';

export default async function ConfirmPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  // Use Admin Client — this page is public and RLS is restricted for security
  const supabase = createAdminClient();

  const { data: confirmation, error } = await supabase
    .from('parent_confirmations')
    .select(`
      id, token, parent_name, confirmed_at, message, expires_at,
      visits(
        id, complaint, visit_date, status,
        students(name, class)
      )
    `)
    .eq('token', token)
    .single();

  if (error || !confirmation) notFound();

  const isExpired = new Date((confirmation as any).expires_at) < new Date();
  const isConfirmed = !!(confirmation as any).confirmed_at;
  const visit = (confirmation as any).visits;
  const student = visit?.students;

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-5 text-white">
            <h1 className="text-xl font-bold">🏥 Konfirmasi Rujukan UKS</h1>
            <p className="text-blue-100 text-sm mt-1">Unit Kesehatan Sekolah</p>
          </div>

          <div className="p-6">
            {/* Visit Summary */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mb-6">
              <h3 className="font-semibold text-slate-800 mb-3">Informasi Kunjungan</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Siswa</span>
                  <span className="font-medium text-slate-800">{student?.name || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Kelas</span>
                  <span className="text-slate-800">{student?.class || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tanggal</span>
                  <span className="text-slate-800">
                    {visit?.visit_date
                      ? formatInTimeZone(new Date(visit.visit_date), 'Asia/Jakarta', 'dd MMM yyyy, HH:mm', { locale: localeId })
                      : '-'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Keluhan</span>
                  <span className="text-slate-800">{visit?.complaint || '-'}</span>
                </div>
              </div>
            </div>

            {/* Status */}
            {isConfirmed ? (
              <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 text-center">
                <div className="text-3xl mb-2">✅</div>
                <h3 className="font-bold text-emerald-700 text-lg">Sudah Dikonfirmasi</h3>
                <p className="text-sm text-emerald-600 mt-1">
                  Oleh: {(confirmation as any).parent_name || '-'}
                </p>
                <p className="text-xs text-emerald-500 mt-1">
                  {formatInTimeZone(
                    new Date((confirmation as any).confirmed_at),
                    'Asia/Jakarta',
                    'dd MMM yyyy, HH:mm WIB',
                    { locale: localeId }
                  )}
                </p>
                {(confirmation as any).message && (
                  <p className="text-sm text-emerald-700 mt-3 italic bg-emerald-100/50 p-3 rounded-lg">
                    "{(confirmation as any).message}"
                  </p>
                )}
              </div>
            ) : isExpired ? (
              <div className="bg-red-50 p-4 rounded-xl border border-red-100 text-center">
                <div className="text-3xl mb-2">⏰</div>
                <h3 className="font-bold text-red-700">Link Sudah Kedaluwarsa</h3>
                <p className="text-sm text-red-600 mt-1">
                  Silakan hubungi petugas UKS untuk mendapatkan link baru.
                </p>
              </div>
            ) : (
              <ConfirmForm token={token} />
            )}
          </div>

          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-500">
              Halaman ini aman dan hanya bisa diakses melalui link yang dikirim oleh petugas UKS.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
