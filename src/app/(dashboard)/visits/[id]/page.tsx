import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth';
import { notFound } from 'next/navigation';
import { formatWIB as format } from '@/lib/wib';
import { id as localeId } from 'date-fns/locale';
import Link from 'next/link';
import { ArrowLeft, User, FileText, Phone, AlertTriangle, CheckCircle, Clock, ExternalLink } from 'lucide-react';
import ReferralActions from './ReferralActions';

export default async function VisitDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole('admin', 'guru');
  const { id } = await params;
  const supabase = await createClient();

  const { data: visit, error } = await supabase
    .from('visits')
    .select(`
      *,
      students(id, name, class, nisn, parent_phone, emergency_contact),
      handled_by_profile:handled_by(full_name),
      visit_medicines(id, quantity_used, medicines(name)),
      referral_followups(id, status, hospital_name, hospital_diagnosis, follow_up_notes, updated_by, created_at),
      parent_confirmations(id, token, parent_name, confirmed_at, message, expires_at)
    `)
    .eq('id', id)
    .single();

  if (error || !visit) notFound();

  const isReferred = visit.status === 'referred';
  const followups = (visit.referral_followups || []).sort(
    (a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );
  const confirmation = visit.parent_confirmations?.[0] || visit.parent_confirmations;
  const latestStatus = followups.length > 0 ? followups[followups.length - 1].status : 'waiting_pickup';

  const statusLabels: Record<string, { label: string; color: string }> = {
    waiting_pickup: { label: 'Menunggu Dijemput', color: 'bg-orange-100 text-orange-700' },
    picked_up: { label: 'Sudah Dijemput', color: 'bg-blue-100 text-blue-700' },
    at_hospital: { label: 'Di RS/Puskesmas', color: 'bg-purple-100 text-purple-700' },
    result_received: { label: 'Hasil Diterima', color: 'bg-emerald-100 text-emerald-700' },
    closed: { label: 'Selesai', color: 'bg-slate-100 text-slate-700' },
  };

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link href="/visits" className="p-2 bg-white rounded-lg shadow-sm border border-slate-100 hover:bg-slate-50 transition">
          <ArrowLeft size={20} className="text-slate-600" />
        </Link>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Detail Kunjungan</h2>
          <p className="text-slate-500 text-sm">
            {format(new Date(visit.visit_date), 'EEEE, dd MMMM yyyy — HH:mm WIB', { locale: localeId })}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Visit info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Visit Details Card */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-start mb-4">
              <h3 className="font-semibold text-slate-800 text-lg">Informasi Kunjungan</h3>
              <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                visit.status === 'handled' ? 'bg-emerald-100 text-emerald-700' :
                visit.status === 'pending' ? 'bg-orange-100 text-orange-700' :
                'bg-red-100 text-red-700'
              }`}>
                {visit.status === 'handled' ? 'Selesai' : visit.status === 'pending' ? 'Dirawat' : 'Dirujuk'}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-slate-500 mb-1">Keluhan</p>
                <p className="text-slate-800 font-medium">{visit.complaint}</p>
              </div>
              {visit.diagnosis && (
                <div>
                  <p className="text-sm text-slate-500 mb-1">Diagnosis</p>
                  <p className="text-slate-800">{visit.diagnosis}</p>
                </div>
              )}
              {visit.action_taken && (
                <div>
                  <p className="text-sm text-slate-500 mb-1">Tindakan</p>
                  <p className="text-slate-800">{visit.action_taken}</p>
                </div>
              )}
              {visit.temperature && (
                <div>
                  <p className="text-sm text-slate-500 mb-1">Suhu</p>
                  <p className="text-slate-800">{visit.temperature}°C</p>
                </div>
              )}
              <div>
                <p className="text-sm text-slate-500 mb-1">Ditangani oleh</p>
                <p className="text-slate-800">{(visit.handled_by_profile as any)?.full_name || '-'}</p>
              </div>
            </div>
            {visit.visit_medicines?.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <p className="text-sm text-slate-500 mb-2">Obat Diberikan</p>
                <div className="flex flex-wrap gap-2">
                  {visit.visit_medicines.map((vm: any) => (
                    <span key={vm.id} className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-sm font-medium">
                      {vm.medicines?.name} ×{vm.quantity_used}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Referral Timeline */}
          {isReferred && (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-semibold text-slate-800 text-lg flex items-center gap-2">
                  <AlertTriangle size={20} className="text-red-500" /> Timeline Rujukan
                </h3>
                <span className={`text-xs px-3 py-1 rounded-full font-medium ${statusLabels[latestStatus]?.color || 'bg-slate-100 text-slate-700'}`}>
                  {statusLabels[latestStatus]?.label || latestStatus}
                </span>
              </div>

              <div className="space-y-4 mb-6">
                {/* Initial referral */}
                <div className="relative pl-6 border-l-2 border-red-200 pb-4">
                  <div className="absolute w-3 h-3 bg-red-500 rounded-full left-[-7px] top-1.5 ring-4 ring-white" />
                  <p className="text-sm font-medium text-red-600">
                    {format(new Date(visit.visit_date), 'dd MMM yyyy, HH:mm', { locale: localeId })}
                  </p>
                  <p className="text-sm text-slate-800 mt-1">Siswa dirujuk ke fasilitas kesehatan</p>
                </div>

                {/* Follow-up entries */}
                {followups.map((fu: any, i: number) => (
                  <div key={fu.id} className="relative pl-6 border-l-2 border-blue-200 pb-4 last:pb-0">
                    <div className="absolute w-3 h-3 bg-blue-500 rounded-full left-[-7px] top-1.5 ring-4 ring-white" />
                    <p className="text-sm font-medium text-blue-600">
                      {format(new Date(fu.created_at), 'dd MMM yyyy, HH:mm', { locale: localeId })}
                    </p>
                    <p className="text-sm text-slate-800 mt-1">
                      Status: <span className="font-medium">{statusLabels[fu.status]?.label || fu.status}</span>
                    </p>
                    {fu.hospital_name && <p className="text-sm text-slate-600 mt-0.5">RS/Klinik: {fu.hospital_name}</p>}
                    {fu.hospital_diagnosis && <p className="text-sm text-slate-600 mt-0.5">Diagnosis RS: {fu.hospital_diagnosis}</p>}
                    {fu.follow_up_notes && <p className="text-sm text-slate-500 mt-0.5 italic">{fu.follow_up_notes}</p>}
                  </div>
                ))}
              </div>

              {/* Add follow-up form */}
              {latestStatus !== 'closed' && (
                <ReferralActions visitId={id} currentStatus={latestStatus} />
              )}
            </div>
          )}
        </div>

        {/* Right: Student info + Confirmation */}
        <div className="space-y-6">
          {/* Student info */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <User size={18} className="text-blue-600" /> Siswa
            </h3>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-slate-500">Nama</p>
                <p className="font-medium text-slate-800">{(visit.students as any)?.name}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Kelas</p>
                <p className="text-slate-800">{(visit.students as any)?.class}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">NISN</p>
                <p className="text-slate-800">{(visit.students as any)?.nisn}</p>
              </div>
              {((visit.students as any)?.parent_phone || (visit.students as any)?.emergency_contact) && (
                <div>
                  <p className="text-sm text-slate-500 flex items-center gap-1"><Phone size={14} /> Kontak Ortu</p>
                  <p className="text-slate-800">{(visit.students as any)?.parent_phone || (visit.students as any)?.emergency_contact}</p>
                </div>
              )}
              <Link
                href={`/students/${(visit.students as any)?.id}`}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium inline-flex items-center gap-1"
              >
                Lihat Kartu Kesehatan <ExternalLink size={14} />
              </Link>
            </div>
          </div>

          {/* Parent Confirmation Status */}
          {isReferred && (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
              <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <CheckCircle size={18} className="text-emerald-600" /> Konfirmasi Orang Tua
              </h3>
              {confirmation && (confirmation as any).confirmed_at ? (
                <div className="bg-emerald-50 p-4 rounded-lg border border-emerald-100">
                  <p className="text-sm font-medium text-emerald-700 flex items-center gap-2">
                    <CheckCircle size={16} /> Sudah Dikonfirmasi
                  </p>
                  <p className="text-sm text-emerald-600 mt-1">
                    Oleh: {(confirmation as any).parent_name || '-'}
                  </p>
                  <p className="text-xs text-emerald-500 mt-1">
                    {format(new Date((confirmation as any).confirmed_at), 'dd MMM yyyy, HH:mm', { locale: localeId })}
                  </p>
                  {(confirmation as any).message && (
                    <p className="text-sm text-emerald-700 mt-2 italic">"{(confirmation as any).message}"</p>
                  )}
                </div>
              ) : confirmation ? (
                <div className="bg-orange-50 p-4 rounded-lg border border-orange-100">
                  <p className="text-sm font-medium text-orange-700 flex items-center gap-2">
                    <Clock size={16} /> Menunggu Konfirmasi
                  </p>
                  <p className="text-xs text-orange-600 mt-2">
                    Link konfirmasi sudah dikirim. Berlaku sampai{' '}
                    {format(new Date((confirmation as any).expires_at), 'dd MMM yyyy HH:mm', { locale: localeId })}.
                  </p>
                </div>
              ) : (
                <p className="text-sm text-slate-500 italic">Belum ada token konfirmasi.</p>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col gap-2">
            <Link
              href={`/visits/${id}/edit`}
              className="w-full text-center px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium text-sm"
            >
              Edit Kunjungan
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
