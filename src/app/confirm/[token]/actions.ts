'use server';

import { createAdminClient } from '@/lib/supabase/admin';

export async function confirmReferral(token: string, prevState: any, formData: FormData) {
  const supabase = createAdminClient();

  const parent_name = formData.get('parent_name') as string;
  const message = formData.get('message') as string;

  if (!parent_name?.trim()) {
    return { error: 'Nama orang tua wajib diisi.' };
  }

  // Atomic conditional update: only succeeds if token is valid, not expired, and not yet confirmed
  const { data: updated, error } = await supabase
    .from('parent_confirmations')
    .update({
      parent_name: parent_name.trim(),
      message: message?.trim() || null,
      confirmed_at: new Date().toISOString(),
    })
    .eq('token', token)
    .is('confirmed_at', null)
    .gte('expires_at', new Date().toISOString())
    .select('id')
    .maybeSingle();

  if (error) {
    return { error: 'Gagal menyimpan konfirmasi: ' + error.message };
  }

  if (!updated) {
    // Either token invalid, already confirmed, or expired
    return { error: 'Token tidak valid, sudah dikonfirmasi, atau sudah kedaluwarsa.' };
  }

  return { success: true };
}
