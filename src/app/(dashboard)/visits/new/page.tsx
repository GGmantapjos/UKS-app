import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth';
import { VisitFormClient } from './VisitFormClient';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default async function NewVisitPage() {
  await requireRole('admin', 'guru');

  const supabase = await createClient();

  const { data: students } = await supabase.from('students').select('id, name, class, nisn').order('name');
  const { data: medicines } = await supabase.from('medicines').select('id, name, stock').gt('stock', 0).order('name');

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/visits" className="p-2 bg-white rounded-lg shadow-sm border border-slate-100 hover:bg-slate-50 transition">
          <ArrowLeft size={20} className="text-slate-600" />
        </Link>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Catat Kunjungan Baru</h2>
          <p className="text-slate-500 text-sm">Masukkan detail kondisi siswa dan penanganan</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <VisitFormClient students={students || []} medicines={medicines || []} />
      </div>
    </div>
  );
}
