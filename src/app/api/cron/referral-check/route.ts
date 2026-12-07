import { createAdminClient } from '@/lib/supabase/admin';
import { NextResponse, type NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  // Verify cron secret to prevent unauthorized/duplicate invocations.
  // Missing secret must fail closed — an open cron endpoint lets anyone trigger
  // notifications and admin-client work.
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const supabase = createAdminClient();

    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

    // Find referred visits that have no follow-up in the last 24 hours
    const { data: referredVisits } = await supabase
      .from('visits')
      .select(`
        id, complaint, visit_date,
        students(name, class),
        referral_followups(id, status, created_at)
      `)
      .eq('status', 'referred')
      .order('visit_date', { ascending: false });

    const staleReferrals = (referredVisits || []).filter((v: any) => {
      const followups = v.referral_followups || [];
      if (followups.length === 0) return true;
      // Check if latest followup is still in early status and older than 24h
      const latest = followups.sort((a: any, b: any) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )[0];
      const isStale = new Date(latest.created_at).getTime() < new Date(twentyFourHoursAgo).getTime();
      const isOpen = ['waiting_pickup', 'picked_up', 'at_hospital'].includes(latest.status);
      return isStale && isOpen;
    });

    if (staleReferrals.length > 0) {
      const names = staleReferrals.slice(0, 3).map((v: any) =>
        `${v.students?.name || 'Unknown'} (${v.students?.class || '-'})`
      ).join(', ');

      await supabase.from('notifications').insert({
        target_role: 'admin',
        title: `📋 ${staleReferrals.length} rujukan belum di-follow-up`,
        message: `Rujukan berikut belum ada update dalam 24 jam terakhir: ${names}${staleReferrals.length > 3 ? ` dan ${staleReferrals.length - 3} lainnya` : ''}.`,
        type: 'referral',
        related_id: null,
        related_table: 'visits',
      });
    }

    return NextResponse.json({
      success: true,
      staleReferrals: staleReferrals.length,
    });
  } catch (error: any) {
    console.error('[cron/referral-check]', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
