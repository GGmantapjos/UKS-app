'use server'

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';

export async function createStudent(prevState: any, formData: FormData) {
  // Only admin/guru can create students
  await requireRole('admin', 'guru');

  const supabase = await createClient();

  const nisn = formData.get('nisn') as string;
  const name = formData.get('name') as string;
  const student_class = formData.get('class') as string;
  const gender = formData.get('gender') as string;
  const date_of_birth = formData.get('date_of_birth') as string;
  const blood_type = formData.get('blood_type') as string;
  const allergies = formData.get('allergies') as string;
  const medical_history = formData.get('medical_history') as string;
  const parent_phone = formData.get('parent_phone') as string;
  const emergency_contact = formData.get('emergency_contact') as string;
  const notes = formData.get('notes') as string;

  const { error } = await supabase
    .from('students')
    .insert({
      nisn,
      name,
      class: student_class,
      gender,
      date_of_birth,
      blood_type: blood_type || null,
      allergies: allergies || null,
      medical_history: medical_history || null,
      parent_phone: parent_phone || null,
      emergency_contact: emergency_contact || null,
      notes: notes || null
    });

  if (error) {
    if (error.code === '23505') {
      return { error: 'NISN sudah terdaftar di sistem.' };
    }
    return { error: 'Gagal menambah siswa: ' + error.message };
  }

  revalidatePath('/students');
  revalidatePath('/dashboard');
  
  redirect('/students');
}
