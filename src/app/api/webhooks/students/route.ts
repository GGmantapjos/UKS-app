import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function parseDateSafe(dateStr: string): string {
  try {
    if (!dateStr) return '';
    let cleanStr = String(dateStr).trim().split(' ')[0]; // Handle cases where Sheets includes timestamp
    
    // Check if it matches somewhat MM/DD/YYYY format from the screenshot
    if (cleanStr.includes('/')) {
      const parts = cleanStr.split('/');
      if (parts.length === 3) {
        // e.g., 3/26/2009 or 03/26/2009 -> parts[0]=M, parts[1]=D, parts[2]=Y
        const m = parts[0].padStart(2, '0');
        const d = parts[1].padStart(2, '0');
        const y = parts[2].length === 2 ? `20${parts[2]}` : parts[2];
        return `${y}-${m}-${d}`;
      }
    }
    
    // Fallback: JS Date parsing
    const d = new Date(cleanStr);
    if (!isNaN(d.getTime())) {
      return d.toISOString().split('T')[0];
    }
    return cleanStr; // If all else fails
  } catch (err) {
    return String(dateStr); // Absolute fallback
  }
}

export async function POST(request: Request) {
  try {
    // 1. Authenticate Request via Secret Header
    const authHeader = request.headers.get('Authorization') || request.headers.get('x-webhook-secret');
    const secret = process.env.GOOGLE_WEBHOOK_SECRET;

    if (!secret || authHeader !== secret) {
      return NextResponse.json({ error: 'Unauthorized access' }, { status: 401 });
    }

    // 2. Parse JSON safely
    let body;
    try {
      body = await request.json();
    } catch (e) {
      return NextResponse.json({ error: 'Payload is not valid JSON' }, { status: 400 });
    }
    
    const students = body?.students;

    if (!students || !Array.isArray(students)) {
      return NextResponse.json({ error: 'Invalid payload format. Missing students array.' }, { status: 400 });
    }

    // 3. Initialize Admin Supabase Client
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
       console.error('[Webhook] Missing Supabase environment variables');
       return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    // 4. Transform Data
    const rawFormatted = students.map((s: any) => ({
      nisn: String(s.nisn || '').trim(),
      name: String(s.name || '').trim(),
      class: String(s.class || '').trim(),
      gender: String(s.gender || '').trim(),
      date_of_birth: parseDateSafe(s.date_of_birth),
      blood_type: s.blood_type ? String(s.blood_type).trim() : null,
      allergies: s.allergies ? String(s.allergies).trim() : null,
      medical_history: s.medical_history ? String(s.medical_history).trim() : null,
      parent_phone: s.parent_phone ? String(s.parent_phone).trim() : null,
      notes: s.notes ? String(s.notes).trim() : null,
    })).filter((s) => s.nisn !== '' && s.nisn !== 'undefined' && s.name !== '');

    // Deduplicate by NISN to prevent Postgres error "affect row a second time"
    const studentMap = new Map();
    rawFormatted.forEach(s => studentMap.set(s.nisn, s));
    const formattedStudents = Array.from(studentMap.values());

    console.log(`[Webhook] Parsed ${formattedStudents.length} unique students (Original length: ${students.length}).`);

    if (formattedStudents.length === 0) {
      return NextResponse.json({ success: true, message: 'No valid data to import. Required columns might be missing.' });
    }

    // 5. Upsert Data to Database
    const { error } = await supabaseAdmin
      .from('students')
      .upsert(formattedStudents, { onConflict: 'nisn' });

    if (error) {
      console.error('[Webhook Supabase Upsert Error]:', JSON.stringify(error));
      return NextResponse.json({ error: error.message || 'Database upsert failed' }, { status: 500 });
    }

    return NextResponse.json({ 
      success: true, 
      message: `${formattedStudents.length} record(s) processed successfully.`
    });

  } catch (err: any) {
    console.error('[Webhook General Exception]:', err.message || err);
    return NextResponse.json({ error: 'Internal server error while processing webhook.' }, { status: 500 });
  }
}
