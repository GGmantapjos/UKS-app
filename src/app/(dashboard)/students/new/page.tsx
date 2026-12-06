import { StudentFormClient } from './StudentFormClient';
import { requireRole } from '@/lib/auth';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default async function NewStudentPage() {
  await requireRole('admin', 'guru');

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/students" className="p-2 bg-white rounded-lg shadow-sm border border-slate-100 hover:bg-slate-50 transition">
          <ArrowLeft size={20} className="text-slate-600" />
        </Link>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Tambah Siswa Baru</h2>
          <p className="text-slate-500 text-sm">Lengkapi data profil siswa untuk rekam medis UKS</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <StudentFormClient />
      </div>
    </div>
  );
}
