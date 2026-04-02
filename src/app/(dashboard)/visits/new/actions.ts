'use server'

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getUserProfile } from '@/lib/auth';

import { formatWIB } from '@/lib/wib';

export async function createVisit(prevState: any, formData: FormData) {
  const supabase = await createClient();
  const profile = await getUserProfile();

  const student_id = formData.get('student_id') as string;
  const complaint = formData.get('complaint') as string;
  const temperatureStr = formData.get('temperature') as string;
  const diagnosis = formData.get('diagnosis') as string;
  const action_taken = formData.get('action_taken') as string;
  const status = formData.get('status') as string;
  const medicine_id = formData.get('medicine_id') as string;

  const temperature = temperatureStr ? parseFloat(temperatureStr) : null;

  // Insert Visit
  const { data: visit, error: visitError } = await supabase
    .from('visits')
    .insert({
      student_id,
      handled_by: profile.id,
      complaint,
      temperature,
      diagnosis,
      action_taken,
      status
    })
    .select()
    .single();

  if (visitError) {
    return { error: 'Gagal mencatat kunjungan: ' + visitError.message };
  }

  // If medicine selected, create visit_medicines record and reduce stock
  if (medicine_id) {
    const { error: medError } = await supabase
      .from('visit_medicines')
      .insert({
        visit_id: visit.id,
        medicine_id,
        quantity_used: 1
      });

    if (medError) {
       console.error("Failed to map medicine to visit:", medError);
       return { error: 'Kunjungan tersimpan, tapi gagal mencatat obat.' };
    }

    const { data: medData } = await supabase
      .from('medicines')
      .select('stock')
      .eq('id', medicine_id)
      .single();

    if (medData && medData.stock > 0) {
      await supabase
        .from('medicines')
        .update({ stock: medData.stock - 1 })
        .eq('id', medicine_id);
    }
  }

  revalidatePath('/dashboard');
  revalidatePath('/visits');
  revalidatePath('/medicines');
  revalidatePath(`/students/${student_id}`);

  // If referred, generate WhatsApp notification link for parent
  if (status === 'referred') {
    const { data: student } = await supabase
      .from('students')
      .select('name, class, emergency_contact, parent_phone')
      .eq('id', student_id)
      .single();

    const targetPhone = student?.parent_phone || student?.emergency_contact;

    if (targetPhone) {
      const message = [
        `🏥 *PEMBERITAHUAN UKS - ${formatWIB(new Date(), 'dd/MM/yyyy')}*`,
        '',
        `Yth. Orang Tua/Wali dari *${student.name}* (Kelas ${student.class}),`,
        '',
        `Putra/putri Anda mendapat penanganan di UKS:`,
        '',
        `📋 *Keluhan:* ${complaint}`,
        diagnosis ? `🩺 *Diagnosis:* ${diagnosis}` : '',
        action_taken ? `💊 *Tindakan:* ${action_taken}` : '',
        '',
        `⚠️ *Status: DIRUJUK ke RS/Puskesmas*`,
        `Mohon segera menjemput putra/putri Anda di sekolah.`,
        '',
        `Terima kasih, Tim UKS Sekolah`,
      ].filter(Boolean).join('\n');

      const cleanPhone = targetPhone.replace(/[^0-9]/g, '');
      const waPhone = cleanPhone.startsWith('0') ? '62' + cleanPhone.slice(1) : cleanPhone;
      const waLink = `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`;

      return {
        success: true,
        referred: true,
        studentName: student.name,
        waLink,
      };
    }
  }
  
  redirect('/visits');
}

