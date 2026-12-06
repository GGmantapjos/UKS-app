'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';

export async function updateVisit(visitId: string, prevState: any, formData: FormData) {
  // Only admin/guru can edit visits
  await requireRole('admin', 'guru');

  const supabase = await createClient();

  const complaint = formData.get('complaint') as string;
  const diagnosis = formData.get('diagnosis') as string;
  const action_taken = formData.get('action_taken') as string;
  const status = formData.get('status') as string;
  const temperatureStr = formData.get('temperature') as string;
  const temperature = temperatureStr ? parseFloat(temperatureStr) : null;

  const { error } = await supabase
    .from('visits')
    .update({
      complaint,
      diagnosis,
      action_taken,
      status,
      ...(temperature !== null ? { temperature } : {}),
    })
    .eq('id', visitId);

  if (error) {
    return { error: 'Gagal memperbarui kunjungan: ' + error.message };
  }

  revalidatePath('/visits');
  revalidatePath(`/visits/${visitId}/edit`);
  redirect('/visits');
}
