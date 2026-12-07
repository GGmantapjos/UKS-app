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

    // 1. Check low stock medicines
    const { data: medicines } = await supabase
      .from('medicines')
      .select('id, name, stock, min_threshold');

    const lowStock = (medicines || []).filter(m => m.stock <= m.min_threshold);

    // 2. Check expiring batches (within 30 days)
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    const { data: expiringBatches } = await supabase
      .from('medicine_batches')
      .select('id, lot_number, expiry_date, quantity, medicines(name)')
      .lte('expiry_date', thirtyDaysFromNow.toISOString().split('T')[0])
      .gt('quantity', 0)
      .order('expiry_date', { ascending: true });

    const notifications: { title: string; message: string; type: string; related_id: string | null; related_table: string }[] = [];

    // Create low stock notifications
    if (lowStock.length > 0) {
      const names = lowStock.slice(0, 5).map(m => `${m.name} (sisa: ${m.stock})`).join(', ');
      notifications.push({
        title: `⚠️ ${lowStock.length} obat stok menipis`,
        message: `Obat berikut mendekati/melewati batas minimum: ${names}${lowStock.length > 5 ? ` dan ${lowStock.length - 5} lainnya` : ''}.`,
        type: 'low_stock',
        related_id: null,
        related_table: 'medicines',
      });
    }

    // Create expiry notifications
    if (expiringBatches && expiringBatches.length > 0) {
      const items = expiringBatches.slice(0, 5).map((b: any) => {
        const daysLeft = Math.ceil((new Date(b.expiry_date).getTime() - Date.now()) / (86400000));
        return `${b.medicines?.name || 'Unknown'} (${daysLeft <= 0 ? 'EXPIRED' : daysLeft + ' hari lagi'})`;
      }).join(', ');

      notifications.push({
        title: `🕐 ${expiringBatches.length} batch obat mendekati kedaluwarsa`,
        message: `Batch berikut perlu diperhatikan: ${items}${expiringBatches.length > 5 ? ` dan ${expiringBatches.length - 5} lainnya` : ''}.`,
        type: 'expiry',
        related_id: null,
        related_table: 'medicine_batches',
      });
    }

    // Insert notifications (using admin client — bypasses RLS)
    if (notifications.length > 0) {
      await supabase.from('notifications').insert(
        notifications.map(n => ({ ...n, target_role: 'admin' }))
      );
    }

    // Cleanup old audit logs (90-day retention)
    await supabase.rpc('cleanup_old_audit_logs', { retention_days: 90 });

    return NextResponse.json({
      success: true,
      created: notifications.length,
      lowStockCount: lowStock.length,
      expiringBatchCount: expiringBatches?.length || 0,
    });
  } catch (error: any) {
    console.error('[cron/stock-check]', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
