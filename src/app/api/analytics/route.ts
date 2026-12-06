import { createClient } from '@/lib/supabase/server';
import { requireRoleApi } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const profile = await requireRoleApi('admin', 'guru');
  if (!profile) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const year = parseInt(searchParams.get('year') || String(new Date().getFullYear()));
  const kelas = searchParams.get('kelas') || '';

  const supabase = await createClient();

  // Fetch all visits for the year with student info
  let query = supabase
    .from('visits')
    .select('id, visit_date, complaint, diagnosis, status, students(name, class)')
    .gte('visit_date', `${year}-01-01`)
    .lte('visit_date', `${year}-12-31T23:59:59`)
    .order('visit_date', { ascending: true });

  const { data: visits, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const allVisits = visits || [];

  // Filter by class if specified
  const filtered = kelas
    ? allVisits.filter((v: any) => v.students?.class === kelas)
    : allVisits;

  // 1. Trend per month
  const monthlyTrend = Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    const count = filtered.filter((v: any) => {
      const d = new Date(v.visit_date);
      return d.getMonth() + 1 === month;
    }).length;
    return { month, count };
  });

  // 2. Distribution per class
  const classMap: Record<string, number> = {};
  allVisits.forEach((v: any) => {
    const cls = v.students?.class || 'Tidak Diketahui';
    classMap[cls] = (classMap[cls] || 0) + 1;
  });
  const classDistribution = Object.entries(classMap)
    .map(([className, count]) => ({ className, count }))
    .sort((a, b) => b.count - a.count);

  // 3. Top complaints
  const complaintMap: Record<string, number> = {};
  filtered.forEach((v: any) => {
    const c = v.complaint || 'Lainnya';
    complaintMap[c] = (complaintMap[c] || 0) + 1;
  });
  const topComplaints = Object.entries(complaintMap)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([complaint, count]) => ({ complaint, count }));

  // 4. Top diagnoses
  const diagnosisMap: Record<string, number> = {};
  filtered.forEach((v: any) => {
    if (v.diagnosis) {
      diagnosisMap[v.diagnosis] = (diagnosisMap[v.diagnosis] || 0) + 1;
    }
  });
  const topDiagnoses = Object.entries(diagnosisMap)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([diagnosis, count]) => ({ diagnosis, count }));

  // 5. Status breakdown
  const statusBreakdown = {
    handled: filtered.filter((v: any) => v.status === 'handled').length,
    referred: filtered.filter((v: any) => v.status === 'referred').length,
    pending: filtered.filter((v: any) => v.status === 'pending').length,
  };

  // 6. Unique classes for filter
  const uniqueClasses = [...new Set(allVisits.map((v: any) => v.students?.class).filter(Boolean))].sort();

  return NextResponse.json({
    year,
    totalVisits: filtered.length,
    monthlyTrend,
    classDistribution,
    topComplaints,
    topDiagnoses,
    statusBreakdown,
    uniqueClasses,
  });
}
