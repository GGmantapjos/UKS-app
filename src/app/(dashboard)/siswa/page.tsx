import { getUserProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import Link from 'next/link';
import { User, Activity, FileText, Pill, PlusCircle, Heart } from 'lucide-react';

export default async function SiswaPortal() {
  const profile = await getUserProfile();
  
  // Only allow siswa role
  if (profile.role !== 'siswa') {
    redirect('/dashboard');
  }

  const supabase = await createClient();

  // Find student record linked to this user (match by email or user_id)
  const { data: student } = await supabase
    .from('students')
    .select('*')
    .eq('user_id', profile.id)
    .single();

  // If no linked student, try matching by name as fallback
  let studentData = student;
  if (!studentData) {
    const { data: byName } = await supabase
      .from('students')
      .select('*')
      .ilike('name', `%${profile.full_name}%`)
      .limit(1)
      .single();
    studentData = byName;
  }

  // Fetch visit history for this student if found
  let visits: any[] = [];
  let visitMeds: any[] = [];
  
  if (studentData) {
    const { data: v } = await supabase
      .from('visits')
      .select(`
        id, visit_date, complaint, diagnosis, action_taken, status,
        handled_by ( full_name )
      `)
      .eq('student_id', studentData.id)
      .order('visit_date', { ascending: false });
    visits = v || [];

    const { data: vm } = await supabase
      .from('visit_medicines')
      .select(`
        id, quantity_used,
        visits!inner(visit_date, student_id),
        medicines(name)
      `)
      .eq('visits.student_id', studentData.id);
    visitMeds = vm || [];
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Heart size={24} className="text-rose-500" /> Portal Siswa
          </h2>
          <p className="text-slate-500 mt-1">Selamat datang, {profile.full_name}</p>
        </div>
        <Link
          href="/siswa/lapor"
          className="bg-rose-600 hover:bg-rose-700 text-white px-5 py-2.5 rounded-lg flex items-center gap-2 transition font-medium shadow-sm"
        >
          <PlusCircle size={18} />
          Lapor Keluhan
        </Link>
      </div>

      {!studentData ? (
        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-100 text-center">
          <User size={48} className="mx-auto text-slate-300 mb-4" />
          <h3 className="text-lg font-semibold text-slate-700 mb-2">Data Belum Terhubung</h3>
          <p className="text-slate-500 text-sm">
            Akun Anda belum terhubung dengan data siswa. Hubungi petugas UKS untuk menghubungkan akun.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Card */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-100">
                <div className="h-16 w-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center">
                  <User size={32} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">{studentData.name}</h3>
                  <p className="text-slate-500">{studentData.nisn} • Kelas {studentData.class}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-500 mb-1">Golongan Darah</p>
                    <p className="font-medium text-slate-800">{studentData.blood_type || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 mb-1">Jenis Kelamin</p>
                    <p className="font-medium text-slate-800">{studentData.gender === 'L' ? 'Laki-laki' : 'Perempuan'}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
              <h4 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <Activity size={18} className="text-rose-600" /> Info Medis Saya
              </h4>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-slate-500 mb-1">Alergi</p>
                  <div className="bg-red-50 text-red-700 px-3 py-2 rounded-lg text-sm">
                    {studentData.allergies || 'Tidak ada catatan alergi'}
                  </div>
                </div>
                <div>
                  <p className="text-sm text-slate-500 mb-1">Riwayat Penyakit</p>
                  <p className="text-sm text-slate-800 bg-slate-50 p-3 rounded-lg border border-slate-100">
                    {studentData.medical_history || '-'}
                  </p>
                </div>
              </div>
            </div>

            {/* Medicines History */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
              <h4 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <Pill size={18} className="text-emerald-600" /> Riwayat Obat
              </h4>
              <div className="space-y-3">
                {visitMeds.length > 0 ? (
                  visitMeds.map((vm: any) => (
                    <div key={vm.id} className="flex justify-between items-center text-sm border-b border-slate-50 last:border-0 pb-2 last:pb-0">
                      <div>
                        <p className="font-medium text-slate-800">{vm.medicines?.name}</p>
                        <p className="text-xs text-slate-500">
                          {format(new Date(vm.visits.visit_date), 'dd MMM yyyy', { locale: localeId })}
                        </p>
                      </div>
                      <span className="bg-emerald-50 text-emerald-700 px-2 py-1 rounded-md font-medium">
                        {vm.quantity_used}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500 italic text-center py-4 bg-slate-50 rounded-lg">Belum ada riwayat obat</p>
                )}
              </div>
            </div>
          </div>

          {/* Visit History */}
          <div className="lg:col-span-2">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-full">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <FileText size={20} className="text-rose-600" /> Riwayat Kunjungan UKS
                </h3>
                <span className="bg-rose-50 text-rose-700 px-3 py-1 rounded-full text-sm font-semibold">
                  {visits.length} Kunjungan
                </span>
              </div>

              <div className="space-y-6">
                {visits.length > 0 ? (
                  visits.map((visit: any) => (
                    <div key={visit.id} className="relative pl-6 border-l-2 border-slate-200 pb-6 last:pb-0">
                      <div className="absolute w-3 h-3 bg-rose-500 rounded-full left-[-7px] top-1.5 ring-4 ring-white" />
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-sm font-medium text-rose-600">
                            {format(new Date(visit.visit_date), 'dd MMM yyyy, HH:mm', { locale: localeId })}
                          </span>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            visit.status === 'handled' ? 'bg-emerald-100 text-emerald-700' :
                            visit.status === 'pending' ? 'bg-orange-100 text-orange-700' :
                            'bg-slate-200 text-slate-700'
                          }`}>
                            {visit.status === 'handled' ? 'Selesai' : 
                             visit.status === 'pending' ? 'Dirawat' : 'Dirujuk'}
                          </span>
                        </div>
                        <h4 className="font-semibold text-slate-800 mb-1">{visit.complaint}</h4>
                        {visit.diagnosis && (
                          <p className="text-sm text-slate-600 mb-1"><span className="font-medium">Diagnosis:</span> {visit.diagnosis}</p>
                        )}
                        {visit.action_taken && (
                          <p className="text-sm text-slate-600"><span className="font-medium">Tindakan:</span> {visit.action_taken}</p>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 text-slate-500">
                    <FileText size={48} className="mx-auto text-slate-300 mb-4" />
                    <p>Anda belum memiliki riwayat kunjungan ke UKS.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
