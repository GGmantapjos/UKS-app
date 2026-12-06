import { getUserProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { redirect } from 'next/navigation';
import { formatWIB as format, startOfDayWIB as startOfDay, endOfDayWIB as endOfDay } from '@/lib/wib';
import { id as localeId } from 'date-fns/locale';
import { Eye, Activity, Users, Clock } from 'lucide-react';

export default async function TamuPage() {
  const profile = await getUserProfile();

  // Only allow tamu role
  if (profile.role !== 'tamu') {
    redirect('/dashboard');
  }

  const supabase = await createClient();
  const todayStart = startOfDay(new Date()).toISOString();
  const todayEnd = endOfDay(new Date()).toISOString();

  // Fetch today's visits only (RLS allows tamu to read today's visits)
  const { data: todayVisits } = await supabase
    .from('visits')
    .select(`
      id, visit_date, complaint, status,
      students ( name, class )
    `)
    .gte('visit_date', todayStart)
    .lte('visit_date', todayEnd)
    .order('visit_date', { ascending: false });

  // Use admin client for student count — tamu no longer has RLS access to students
  const adminClient = createAdminClient();
  const { count: totalStudents } = await adminClient
    .from('students')
    .select('*', { count: 'exact', head: true });

  const todayCount = todayVisits?.length || 0;
  const pendingToday = todayVisits?.filter(v => v.status === 'pending').length || 0;
  const handledToday = todayVisits?.filter(v => v.status === 'handled').length || 0;

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Eye size={24} className="text-amber-500" /> Mode Tamu
        </h2>
        <p className="text-slate-500 mt-1">
          Anda melihat data hari ini ({format(new Date(), 'EEEE, dd MMMM yyyy', { locale: localeId })}) dalam mode baca saja.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium text-slate-500">Kunjungan Hari Ini</h3>
            <p className="text-2xl font-bold text-amber-600 mt-2">{todayCount}</p>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
            <Activity size={24} />
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium text-slate-500">Sedang Dirawat</h3>
            <p className="text-2xl font-bold text-orange-600 mt-2">{pendingToday}</p>
          </div>
          <div className="p-3 bg-orange-50 text-orange-600 rounded-lg">
            <Clock size={24} />
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium text-slate-500">Total Siswa Terdaftar</h3>
            <p className="text-2xl font-bold text-slate-700 mt-2">{totalStudents || 0}</p>
          </div>
          <div className="p-3 bg-slate-50 text-slate-600 rounded-lg">
            <Users size={24} />
          </div>
        </div>
      </div>

      {/* Today's Visits */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-amber-50">
          <h3 className="font-semibold text-amber-800">📋 Log Kunjungan UKS Hari Ini</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-sm border-b border-slate-100">
                <th className="px-6 py-4 font-medium">Waktu</th>
                <th className="px-6 py-4 font-medium">Siswa</th>
                <th className="px-6 py-4 font-medium">Keluhan</th>
                <th className="px-6 py-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {todayVisits && todayVisits.length > 0 ? (
                todayVisits.map((visit: any) => (
                  <tr key={visit.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition">
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {format(new Date(visit.visit_date), 'HH:mm', { locale: localeId })}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-800">{(visit.students as any)?.name}</p>
                      <p className="text-xs text-slate-500">Kelas {(visit.students as any)?.class}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-800">{visit.complaint}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        visit.status === 'handled' ? 'bg-emerald-100 text-emerald-700' :
                        visit.status === 'pending' ? 'bg-orange-100 text-orange-700' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {visit.status === 'handled' ? 'Selesai' : 
                         visit.status === 'pending' ? 'Dirawat' : 'Dirujuk'}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                    Belum ada kunjungan hari ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-700 text-center">
        🔒 Mode tamu hanya bisa melihat data hari ini. Untuk akses lengkap, silakan login dengan akun petugas.
      </div>
    </div>
  );
}
