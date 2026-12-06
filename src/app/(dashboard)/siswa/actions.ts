'use server';

import { createClient } from '@/lib/supabase/server';
import { getUserProfile } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function linkStudentToUser(prevState: any, formData: FormData) {
  const supabase = await createClient();
  const profile = await getUserProfile();

  if (profile.role !== 'siswa') {
    return { error: 'Hanya role siswa yang dapat mengaitkan data.' };
  }

  const nisn = formData.get('nisn') as string;
  const dateOfBirth = formData.get('date_of_birth') as string;

  if (!nisn || !dateOfBirth) {
    return { error: 'NISN dan Tanggal Lahir wajib diisi.' };
  }

  // Find student by NISN and Date of Birth
  const { data: student, error: searchError } = await supabase
    .from('students')
    .select('id, user_id')
    .eq('nisn', nisn)
    .eq('date_of_birth', dateOfBirth)
    .single();

  if (searchError || !student) {
    return { error: 'Data siswa tidak ditemukan. Periksa kembali NISN dan Tanggal Lahir.' };
  }

  if (student.user_id) {
    if (student.user_id === profile.id) {
      return { success: true }; // Already linked
    }
    return { error: 'Data siswa ini sudah dikaitkan dengan akun lain.' };
  }

  // Update student to link current user_id
  const { error: updateError } = await supabase
    .from('students')
    .update({ user_id: profile.id })
    .eq('id', student.id);

  if (updateError) {
    return { error: 'Gagal mengaitkan data: ' + updateError.message };
  }

  revalidatePath('/siswa');
  
  return { success: true };
}
