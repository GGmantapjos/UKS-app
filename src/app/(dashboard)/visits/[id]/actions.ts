'use server';

import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function addReferralFollowup(visitId: string, prevState: any, formData: FormData) {
  const profile = await requireRole('admin', 'guru');
  const supabase = await createClient();

  const status = formData.get('status') as string;
  const hospital_name = formData.get('hospital_name') as string;
  const hospital_diagnosis = formData.get('hospital_diagnosis') as string;
  const follow_up_notes = formData.get('follow_up_notes') as string;

  if (!status) return { error: 'Status wajib dipilih.' };

  const { error } = await supabase
    .from('referral_followups')
    .insert({
      visit_id: visitId,
      status,
      hospital_name: hospital_name || null,
      hospital_diagnosis: hospital_diagnosis || null,
      follow_up_notes: follow_up_notes || null,
      updated_by: profile.id,
    });

  if (error) return { error: 'Gagal menyimpan: ' + error.message };

  revalidatePath(`/visits/${visitId}`);
  return { success: true };
}

export async function generateParentConfirmation(visitId: string) {
  const profile = await requireRole('admin', 'guru');
  const supabase = await createClient();

  // Generate a cryptographically random token
  const tokenBytes = new Uint8Array(32);
  crypto.getRandomValues(tokenBytes);
  const token = Array.from(tokenBytes).map(b => b.toString(16).padStart(2, '0')).join('');

  const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000); // 72 hours

  // Check if one already exists
  const { data: existing } = await supabase
    .from('parent_confirmations')
    .select('id, token')
    .eq('visit_id', visitId)
    .single();

  if (existing) {
    return { token: existing.token };
  }

  const { error } = await supabase
    .from('parent_confirmations')
    .insert({
      visit_id: visitId,
      token,
      expires_at: expiresAt.toISOString(),
    });

  if (error) return { error: 'Gagal membuat token: ' + error.message };

  revalidatePath(`/visits/${visitId}`);
  return { token };
}
