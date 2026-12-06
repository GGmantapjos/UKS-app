import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { EditStudentFormClient } from './EditStudentFormClient';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default async function EditStudentPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole('admin', 'guru');

  const supabase = await createClient();
  const resolvedParams = await params;
  const studentId = resolvedParams.id;

  const { data: student, error } = await supabase
    .from('students')
    .select('*')
    .eq('id', studentId)
    .single();

  if (error || !student) {
    notFound();
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Link href={`/students/${studentId}`} className="p-2 bg-white rounded-lg shadow-sm border border-slate-100 hover:bg-slate-50 transition">
          <ArrowLeft size={20} className="text-slate-600" />
        </Link>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Edit Data Siswa</h2>
          <p className="text-slate-500 text-sm">Perbarui informasi profil dan rekam medis siswa</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <EditStudentFormClient student={student} />
      </div>
    </div>
  );
}
