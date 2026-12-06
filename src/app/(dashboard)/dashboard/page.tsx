import { getUserProfile } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import AdvancedDashboardClient, { DashboardData } from '@/components/dashboard/AdvancedDashboardClient';

export default async function DashboardPage() {
  const profile = await getUserProfile();
  
  // Protect page
  if (profile.role === 'siswa') redirect('/siswa');
  if (profile.role === 'tamu') redirect('/tamu');

  const supabase = await createClient();

  // Fetch massive raw data for analytics
  const [
    { data: allVisitsData },
    { count: totalStudents },
    { data: medicinesData },
  ] = await Promise.all([
    supabase
      .from('visits')
      .select(`
        id,
        visit_date,
        status,
        complaint,
        students ( class )
      `),
    supabase
      .from('students')
      .select('*', { count: 'exact', head: true }),
    supabase
      .from('medicines')
      .select('name, stock, min_threshold')
  ]);

  const allVisits = allVisitsData || [];
  const medicines = medicinesData || [];

  // 1. STATS
  const stats = {
    totalVisits: allVisits.length,
    handledVisits: allVisits.filter(v => v.status === 'handled').length,
    referredVisits: allVisits.filter(v => v.status === 'referred').length,
    pendingVisits: allVisits.filter(v => v.status === 'pending').length,
  };

  // 2. MONTHLY TRENDS (Current Year)
  const currentYear = new Date().getFullYear();
  const monthsData = [
    { name: 'Jan', handled: 0, referred: 0, pending: 0 },
    { name: 'Feb', handled: 0, referred: 0, pending: 0 },
    { name: 'Mar', handled: 0, referred: 0, pending: 0 },
    { name: 'Apr', handled: 0, referred: 0, pending: 0 },
    { name: 'May', handled: 0, referred: 0, pending: 0 },
    { name: 'Jun', handled: 0, referred: 0, pending: 0 },
    { name: 'Jul', handled: 0, referred: 0, pending: 0 },
    { name: 'Aug', handled: 0, referred: 0, pending: 0 },
    { name: 'Sep', handled: 0, referred: 0, pending: 0 },
    { name: 'Oct', handled: 0, referred: 0, pending: 0 },
    { name: 'Nov', handled: 0, referred: 0, pending: 0 },
    { name: 'Dec', handled: 0, referred: 0, pending: 0 },
  ];

  allVisits.forEach((v) => {
    if (!v.visit_date) return;
    const d = new Date(v.visit_date);
    if (d.getFullYear() === currentYear) {
      const monthIdx = d.getMonth();
      const status = v.status as 'handled' | 'referred' | 'pending';
      if (status && monthsData[monthIdx][status] !== undefined) {
        monthsData[monthIdx][status] += 1;
      }
    }
  });

  const monthlyTrends = monthsData.map(m => ({
    month: m.name,
    handled: m.handled,
    referred: m.referred,
    pending: m.pending,
  }));

  // 3. CLASS DISTRIBUTION
  const classMap: Record<string, number> = {};
  allVisits.forEach(v => {
    const studentClass = (v.students as any)?.class;
    if (studentClass) {
      classMap[studentClass] = (classMap[studentClass] || 0) + 1;
    }
  });
  const classDistribution = Object.entries(classMap)
    .sort((a, b) => b[1] - a[1]) // highest first
    .map(([name, value]) => ({ name, value }));

  // Fallback if no data
  if (classDistribution.length === 0) {
    classDistribution.push({ name: 'Belum ada data', value: 1 });
  }

  // 4. TOP COMPLAINTS
  const complaintMap: Record<string, number> = {};
  allVisits.forEach(v => {
    const comp = v.complaint || 'Tidak diketahui';
    complaintMap[comp] = (complaintMap[comp] || 0) + 1;
  });
  const topComplaints = Object.entries(complaintMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));

  // 5. LOW STOCK ITEMS
  const lowStockItems = medicines
    .filter(m => m.stock <= m.min_threshold)
    .map(m => ({ name: m.name, stock: m.stock, threshold: m.min_threshold }));

  // Bundle Data
  const dashboardData: DashboardData = {
    stats,
    monthlyTrends,
    classDistribution,
    topComplaints,
    lowStockItems,
    programOverview: {
      totalStudents: totalStudents || 0,
      totalMedicines: medicines.length,
    }
  };

  return (
    <div className="-mx-6 -mt-6">
      <AdvancedDashboardClient data={dashboardData} />
    </div>
  );
}
