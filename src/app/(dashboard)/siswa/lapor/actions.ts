'use server'

import { createClient } from '@/lib/supabase/server';
import { getUserProfile } from '@/lib/auth';

export async function submitComplaint(prevState: any, formData: FormData) {
  const supabase = await createClient();
  const profile = await getUserProfile();

  const complaint = formData.get('complaint') as string;
  const temperatureStr = formData.get('temperature') as string;
  const duration = formData.get('duration') as string;

  if (!complaint) {
    return { error: 'Keluhan wajib diisi.' };
  }

  // Find student linked to this user (only by user_id — no name guessing)
  const { data: student } = await supabase
    .from('students')
    .select('id')
    .eq('user_id', profile.id)
    .single();

  const studentId = student?.id || null;

  if (!studentId) {
    return { error: 'Data siswa belum terhubung. Silakan hubungkan NISN dan Tanggal Lahir di Portal Siswa terlebih dahulu.' };
  }

  const temperature = temperatureStr ? parseFloat(temperatureStr) : null;
  const fullComplaint = duration ? `${complaint} (${duration})` : complaint;

  // Create a visit with status 'pending' (waiting for UKS staff)
  const { error } = await supabase
    .from('visits')
    .insert({
      student_id: studentId,
      handled_by: profile.id,
      complaint: fullComplaint,
      temperature,
      status: 'pending',
      action_taken: 'Dilaporkan oleh siswa - menunggu penanganan',
    });

  if (error) {
    return { error: 'Gagal mengirim laporan: ' + error.message };
  }

  return { success: true };
}
