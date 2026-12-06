import { NextResponse } from 'next/server';
import { requireRoleApi } from '@/lib/auth';
import { formatWIB } from '@/lib/wib';

export async function POST(request: Request) {
  // Only admin/guru can generate parent notification links
  const profile = await requireRoleApi('admin', 'guru');
  if (!profile) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { studentName, studentClass, complaint, diagnosis, action, parentContact } = body;

    if (!parentContact) {
      return NextResponse.json({ error: 'Kontak orang tua tidak tersedia.' }, { status: 400 });
    }

    // Build the notification message
    const message = [
      `🏥 *PEMBERITAHUAN UKS - ${formatWIB(new Date(), 'dd/MM/yyyy')}*`,
      '',
      `Yth. Orang Tua/Wali dari *${studentName}* (Kelas ${studentClass}),`,
      '',
      `Kami menginformasikan bahwa putra/putri Anda telah mendapat penanganan di UKS dengan rincian sebagai berikut:`,
      '',
      `📋 *Keluhan:* ${complaint}`,
      diagnosis ? `🩺 *Diagnosis:* ${diagnosis}` : '',
      action ? `💊 *Tindakan:* ${action}` : '',
      '',
      `⚠️ *Status: DIRUJUK*`,
      `Siswa perlu mendapat pemeriksaan lebih lanjut di fasilitas kesehatan. Mohon segera dapat menjemput putra/putri Anda di sekolah.`,
      '',
      `Terima kasih,`,
      `Tim UKS Sekolah`,
    ].filter(Boolean).join('\n');

    // Generate WhatsApp link
    const cleanPhone = parentContact.replace(/[^0-9]/g, '');
    const waPhone = cleanPhone.startsWith('0') ? '62' + cleanPhone.slice(1) : cleanPhone;
    const waLink = `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`;

    // In a production environment, you would also send an email here using
    // Supabase Edge Functions, Resend, or similar. For now, we return the 
    // WhatsApp link for the user to click.

    return NextResponse.json({
      success: true,
      message: 'Link notifikasi berhasil dibuat.',
      whatsappLink: waLink,
      previewMessage: message,
    });

  } catch (error: any) {
    console.error('Notify parent error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
