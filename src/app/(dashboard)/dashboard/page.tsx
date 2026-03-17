import { getUserProfile } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { VisitsChart } from '@/components/dashboard/VisitsChart';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import { id } from 'date-fns/locale';
import { Activity, Users, AlertTriangle, Clock } from 'lucide-react';
import Link from 'next/link';
import { LowStockAlert } from '@/components/dashboard/LowStockAlert';
import { ExpiryAlert } from '@/components/dashboard/ExpiryAlert';

export default async function DashboardPage() {
  const profile = await getUserProfile();
  
  if (profile.role === 'siswa') {
    redirect('/siswa');
  }
  if (profile.role === 'tamu') {
    redirect('/tamu');
  }

  const supabase = await createClient();

  const todayStart = startOfDay(new Date()).toISOString();
  const todayEnd = endOfDay(new Date()).toISOString();

  // Fetch Kunjungan Hari Ini
  const { count: visitsToday } = await supabase
    .from('visits')
    .select('*', { count: 'exact', head: true })
    .gte('visit_date', todayStart)
    .lte('visit_date', todayEnd);

  // Fetch Total Siswa
  const { count: totalStudents } = await supabase
    .from('students')
    .select('*', { count: 'exact', head: true });

  // Fetch Stok Menipis
  const { data: medicines } = await supabase
    .from('medicines')
    .select('name, stock, min_threshold, expiry_date');
    
  const lowStockMedicines = medicines?.filter(m => m.stock <= m.min_threshold) || [];
  const lowStockCount = lowStockMedicines.length;

  // Fetch medicines expiring within 90 days
  const now = new Date();
  const expiringMedicines = (medicines || [])
    .filter(m => m.expiry_date)
    .map(m => {
      const expiryDate = new Date(m.expiry_date);
      const daysLeft = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return { name: m.name, expiry_date: m.expiry_date, daysLeft };
    })
    .filter(m => m.daysLeft >= 0 && m.daysLeft <= 90)
    .sort((a, b) => a.daysLeft - b.daysLeft);

  // Di ruang UKS (Pending visits)
  const { count: pendingVisits } = await supabase
    .from('visits')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'pending');

  // Fetch Recent Visits (last 5)
  const { data: recentVisits } = await supabase
    .from('visits')
    .select(`
      id,
      visit_date,
      complaint,
      status,
      students ( name, class )
    `)
    .order('visit_date', { ascending: false })
    .limit(5);

  // Fetch Chart Data (last 7 days aggregate)
  const sevenDaysAgoStart = startOfDay(subDays(new Date(), 6)).toISOString();
  
  const { data: visitsLast7Days } = await supabase
    .from('visits')
    .select('visit_date')
    .gte('visit_date', sevenDaysAgoStart)
    .lte('visit_date', todayEnd);

  const chartData = Array.from({ length: 7 }).map((_, i) => {
    const d = subDays(new Date(), 6 - i);
    const dayStart = startOfDay(d).getTime();
    const dayEnd = endOfDay(d).getTime();
    
    const count = visitsLast7Days?.filter((v) => {
      const vTime = new Date(v.visit_date).getTime();
      return vTime >= dayStart && vTime <= dayEnd;
    }).length || 0;

    return {
      name: format(d, 'EEEE', { locale: id }),
      total: count
    };
  });

  return (
    <div>
      <LowStockAlert medicines={lowStockMedicines} />
      <ExpiryAlert medicines={expiringMedicines} />
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Dashboard</h2>
      
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 mb-8">
        <h3 className="text-lg font-semibold text-slate-800">Selamat datang, {profile.full_name}!</h3>
        <p className="text-slate-500 mt-1">Anda login sebagai <span className="font-medium text-slate-700 capitalize">{profile.role}</span>.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium text-slate-500">Kunjungan Hari Ini</h3>
            <p className="text-2xl font-bold text-blue-600 mt-2">{visitsToday || 0}</p>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <Activity size={24} />
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium text-slate-500">Total Siswa</h3>
            <p className="text-2xl font-bold text-slate-700 mt-2">{totalStudents || 0}</p>
          </div>
          <div className="p-3 bg-slate-50 text-slate-600 rounded-lg">
            <Users size={24} />
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium text-slate-500">Stok Obat Menipis</h3>
            <p className="text-2xl font-bold text-red-600 mt-2">{lowStockCount}</p>
          </div>
          <div className="p-3 bg-red-50 text-red-600 rounded-lg">
            <AlertTriangle size={24} />
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium text-slate-500">Di Ruang UKS (Pending)</h3>
            <p className="text-2xl font-bold text-orange-600 mt-2">{pendingVisits || 0}</p>
          </div>
          <div className="p-3 bg-orange-50 text-orange-600 rounded-lg">
            <Clock size={24} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">Tren Kunjungan 7 Hari Terakhir</h3>
          <VisitsChart data={chartData} />
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-slate-800">Kunjungan Terakhir</h3>
            <Link href="/visits" className="text-sm text-blue-600 hover:underline">Lihat Semua</Link>
          </div>
          
          <div className="space-y-4">
            {recentVisits && recentVisits.length > 0 ? (
              recentVisits.map((visit) => (
                <div key={visit.id} className="flex justify-between items-start pb-4 border-b border-slate-50 last:border-0 last:pb-0">
                  <div>
                    <p className="font-medium text-slate-800">{(visit.students as any)?.name || 'Unknown'}</p>
                    <p className="text-sm text-slate-500">{visit.complaint}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400">{format(new Date(visit.visit_date), 'dd MMM', { locale: id })}</p>
                    <span className={`text-xs px-2 py-1 rounded-full mt-1 inline-block ${
                      visit.status === 'handled' ? 'bg-emerald-50 text-emerald-600' :
                      visit.status === 'pending' ? 'bg-orange-50 text-orange-600' :
                      'bg-slate-50 text-slate-600'
                    }`}>
                      {visit.status === 'handled' ? 'Selesai' : 
                       visit.status === 'pending' ? 'Dirawat' : 'Dirujuk'}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500 text-center py-4">Belum ada data kunjungan.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
