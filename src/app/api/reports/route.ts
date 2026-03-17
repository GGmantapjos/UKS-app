import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const month = parseInt(searchParams.get('month') || String(new Date().getMonth() + 1));
  const year = parseInt(searchParams.get('year') || String(new Date().getFullYear()));

  const supabase = await createClient();

  // Calculate date range for the given month
  const startDate = new Date(year, month - 1, 1).toISOString();
  const endDate = new Date(year, month, 0, 23, 59, 59).toISOString();

  // Fetch visits for the month
  const { data: visits, error } = await supabase
    .from('visits')
    .select(`
      id,
      visit_date,
      complaint,
      diagnosis,
      action_taken,
      status,
      temperature,
      students ( name, class, nisn )
    `)
    .gte('visit_date', startDate)
    .lte('visit_date', endDate)
    .order('visit_date', { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Aggregations
  const totalVisits = visits?.length || 0;
  const handledCount = visits?.filter(v => v.status === 'handled').length || 0;
  const referredCount = visits?.filter(v => v.status === 'referred').length || 0;
  const pendingCount = visits?.filter(v => v.status === 'pending').length || 0;

  // Top complaints
  const complaintMap: Record<string, number> = {};
  visits?.forEach(v => {
    const c = v.complaint || 'Lainnya';
    complaintMap[c] = (complaintMap[c] || 0) + 1;
  });
  const topComplaints = Object.entries(complaintMap)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([complaint, count]) => ({ complaint, count }));

  return NextResponse.json({
    month,
    year,
    summary: {
      totalVisits,
      handledCount,
      referredCount,
      pendingCount,
    },
    topComplaints,
    visits: visits?.map((v: any) => ({
      date: v.visit_date,
      studentName: v.students?.name || '-',
      studentClass: v.students?.class || '-',
      complaint: v.complaint,
      diagnosis: v.diagnosis || '-',
      action: v.action_taken || '-',
      status: v.status,
      temperature: v.temperature,
    })) || [],
  });
}
