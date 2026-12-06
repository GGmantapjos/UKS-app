'use server'

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';

export async function createMedicine(prevState: any, formData: FormData) {
  // Only admin/guru can create medicines
  await requireRole('admin', 'guru');

  const supabase = await createClient();

  const name = formData.get('name') as string;
  const category = formData.get('category') as string;
  const unit = formData.get('unit') as string;
  const stock = parseInt(formData.get('stock') as string);
  const min_threshold = parseInt(formData.get('min_threshold') as string);
  const expiry_date = formData.get('expiry_date') as string;
  const description = formData.get('description') as string;

  const { error } = await supabase
    .from('medicines')
    .insert({
      name,
      category,
      unit,
      stock,
      min_threshold,
      expiry_date: expiry_date || null,
      description: description || null
    });

  if (error) {
    return { error: 'Gagal menambah obat: ' + error.message };
  }

  revalidatePath('/medicines');
  revalidatePath('/dashboard');
  
  redirect('/medicines');
}
