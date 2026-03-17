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

  // Find student linked to this user
  let studentId: string | null = null;

  const { data: student } = await supabase
    .from('students')
    .select('id')
    .eq('user_id', profile.id)
    .single();

  if (student) {
    studentId = student.id;
  } else {
    // Fallback: match by name
    const { data: byName } = await supabase
      .from('students')
      .select('id')
      .ilike('name', `%${profile.full_name}%`)
      .limit(1)
      .single();
    
    if (byName) {
      studentId = byName.id;
    }
  }

  if (!studentId) {
    return { error: 'Data siswa tidak ditemukan. Hubungi petugas UKS.' };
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
