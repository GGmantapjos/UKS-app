'use server';

import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function addBatch(medicineId: string, prevState: any, formData: FormData) {
  await requireRole('admin', 'guru');
  const supabase = await createClient();

  const lot_number = formData.get('lot_number') as string;
  const quantity = parseInt(formData.get('quantity') as string);
  const expiry_date = formData.get('expiry_date') as string;
  const received_at = formData.get('received_at') as string;
  const notes = formData.get('notes') as string;

  if (!quantity || quantity <= 0) return { error: 'Jumlah harus lebih dari 0.' };
  if (!expiry_date) return { error: 'Tanggal kedaluwarsa wajib diisi.' };

  const { error } = await supabase
    .from('medicine_batches')
    .insert({
      medicine_id: medicineId,
      lot_number: lot_number || null,
      quantity,
      expiry_date,
      received_at: received_at || new Date().toISOString().split('T')[0],
      notes: notes || null,
    });

  if (error) return { error: 'Gagal menambah batch: ' + error.message };

  revalidatePath(`/medicines/${medicineId}`);
  revalidatePath(`/medicines/${medicineId}/batches`);
  revalidatePath('/medicines');
  revalidatePath('/dashboard');
  return { success: true };
}
