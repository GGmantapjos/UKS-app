'use server'

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';

import { formatWIB } from '@/lib/wib';

export async function createVisit(prevState: any, formData: FormData) {
  // Only admin/guru can create visits from admin panel
  const profile = await requireRole('admin', 'guru');

  const supabase = await createClient();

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

  // If medicine selected, reduce stock first then record — ensures consistency
  if (medicine_id) {
    // Try batch-based decrement first (FEFO)
    let usedBatchId: string | null = null;
    let stockDecremented = false;

    const { data: batchId, error: batchError } = await supabase
      .rpc('decrement_batch_stock', {
        p_medicine_id: medicine_id,
        p_quantity: 1
      });

    if (!batchError && batchId) {
      usedBatchId = batchId;
      stockDecremented = true;
    } else {
      // Fallback to simple stock decrement
      const { data: decremented } = await supabase.rpc('decrement_medicine_stock', {
        p_medicine_id: medicine_id,
        p_quantity: 1
      });
      stockDecremented = !!decremented;
    }

    if (!stockDecremented) {
      return { error: 'Stok obat tidak mencukupi. Kunjungan tersimpan tanpa pencatatan obat.' };
    }

    const { error: medError } = await supabase
      .from('visit_medicines')
      .insert({
        visit_id: visit.id,
        medicine_id,
        batch_id: usedBatchId,
        quantity_used: 1
      });

    if (medError) {
       console.error("Failed to map medicine to visit:", medError);
       return { error: 'Kunjungan tersimpan, tapi gagal mencatat obat.' };
    }
  }

  // If referred: auto-create referral follow-up and parent confirmation token
  if (status === 'referred') {
    // Create initial follow-up entry
    await supabase.from('referral_followups').insert({
      visit_id: visit.id,
      status: 'waiting_pickup',
      follow_up_notes: 'Siswa dirujuk ke fasilitas kesehatan.',
      updated_by: profile.id,
    });

    // Generate confirmation token for parent
    const tokenBytes = new Uint8Array(32);
    crypto.getRandomValues(tokenBytes);
    const confirmToken = Array.from(tokenBytes).map(b => b.toString(16).padStart(2, '0')).join('');
    const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000); // 72 hours

    await supabase.from('parent_confirmations').insert({
      visit_id: visit.id,
      token: confirmToken,
      expires_at: expiresAt.toISOString(),
    });

    // Get student data for WA notification
    const { data: student } = await supabase
      .from('students')
      .select('name, class, emergency_contact, parent_phone')
      .eq('id', student_id)
      .single();

    const targetPhone = student?.parent_phone || student?.emergency_contact;

    if (targetPhone) {
      // Build confirmation URL
      const baseUrl = process.env.NEXT_PUBLIC_SITE_URL
        || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');
      const confirmUrl = `${baseUrl}/confirm/${confirmToken}`;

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
        `📋 *Konfirmasi penerimaan informasi:*`,
        confirmUrl,
        '',
        `Terima kasih, Tim UKS Sekolah`,
      ].filter(Boolean).join('\n');

      const cleanPhone = targetPhone.replace(/[^0-9]/g, '');
      const waPhone = cleanPhone.startsWith('0') ? '62' + cleanPhone.slice(1) : cleanPhone;
      const waLink = `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`;

      revalidatePath('/dashboard');
      revalidatePath('/visits');
      revalidatePath('/medicines');
      revalidatePath(`/students/${student_id}`);

      return {
        success: true,
        referred: true,
        studentName: student.name,
        waLink,
      };
    }
  }

  revalidatePath('/dashboard');
  revalidatePath('/visits');
  revalidatePath('/medicines');
  revalidatePath(`/students/${student_id}`);
  
  redirect('/visits');
}
