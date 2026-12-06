import { createClient } from '@/lib/supabase/server';
import { requireRoleApi } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function POST() {
  // Only admin can access backup
  const profile = await requireRoleApi('admin');
  if (!profile) {
    return NextResponse.json({ error: 'Akses ditolak. Hanya admin yang bisa melakukan backup.' }, { status: 403 });
  }

  try {
    const supabase = await createClient();

    // 1. Fetch visits
    const { data: visits } = await supabase
      .from('visits')
      .select(`
        visit_date,
        complaint,
        diagnosis,
        action_taken,
        status,
        students ( name, class, nisn )
      `);

    // 2. Fetch students
    const { data: students } = await supabase
      .from('students')
      .select('nisn, name, class, gender, blood_type, allergies, medical_history');

    // 3. Fetch medicines
    const { data: medicines } = await supabase
      .from('medicines')
      .select('name, category, stock, unit, min_threshold, expiry_date');

    // The script URL should be set in environment variables
    const googleScriptUrl = process.env.GOOGLE_SCRIPT_URL;

    if (!googleScriptUrl) {
      // Return error instead of false success — prevents false sense of security
      console.error("[backup] GOOGLE_SCRIPT_URL is not set. Backup cannot proceed.");
      return NextResponse.json({ 
        success: false, 
        error: 'GOOGLE_SCRIPT_URL belum dikonfigurasi. Backup tidak dapat dilakukan. Hubungi administrator.',
      }, { status: 503 });
    }

    // Prepare data to send
    const payload = {
      timestamp: new Date().toISOString(),
      visits: visits?.map((v: any) => ({
        date: v.visit_date,
        student_name: v.students?.name,
        student_class: v.students?.class,
        complaint: v.complaint,
        diagnosis: v.diagnosis,
        action: v.action_taken,
        status: v.status
      })) || [],
      students: students?.map((s: any) => ({
        nisn: s.nisn,
        name: s.name,
        class: s.class,
        gender: s.gender,
        blood_type: s.blood_type || '',
        allergies: s.allergies || '',
        medical_history: s.medical_history || ''
      })) || [],
      medicines: medicines?.map((m: any) => ({
        name: m.name,
        category: m.category,
        stock: m.stock,
        unit: m.unit,
        min_threshold: m.min_threshold,
        expiry_date: m.expiry_date || ''
      })) || []
    };

    const response = await fetch(googleScriptUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Google Script returned ${response.status}`);
    }

    const scriptResult = await response.json();

    return NextResponse.json({ 
      success: true, 
      summary: scriptResult.summary || {
        visits: payload.visits.length,
        students: payload.students.length,
        medicines: payload.medicines.length
      }
    });

  } catch (error: any) {
    console.error('Backup Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
