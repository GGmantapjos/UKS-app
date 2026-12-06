import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { requireRoleApi } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const profile = await requireRoleApi('admin', 'guru');
    if (!profile) {
      return NextResponse.json({ error: 'Akses ditolak.' }, { status: 403 });
    }

    const supabase = await createClient();
    const body = await request.json();

    if (body.all) {
      await supabase.from('notifications').update({ is_read: true }).eq('is_read', false);
    } else if (body.id) {
      await supabase.from('notifications').update({ is_read: true }).eq('id', body.id);
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
