import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth';
import Link from 'next/link';
import { SearchInput } from '@/components/SearchInput';
import { FilterSelect } from '@/components/FilterSelect';
import { Plus } from 'lucide-react';

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kelas?: string; gender?: string }>;
}) {
  await requireRole('admin', 'guru');

  const params = await searchParams;
  const query = params.q;
  const kelas = params.kelas;
  const gender = params.gender;

  const supabase = await createClient();

  // Fetch all classes for filter options
  const { data: allStudents } = await supabase
    .from('students')
    .select('class')
    .order('class');

  const uniqueClasses = [...new Set((allStudents || []).map((s) => s.class).filter(Boolean))].sort();

  let dbQuery = supabase.from('students').select('*').order('name');

  if (query) {
    dbQuery = dbQuery.or(`name.ilike.%${query}%,nisn.ilike.%${query}%`);
  }
  if (kelas) {
    dbQuery = dbQuery.eq('class', kelas);
  }
  if (gender) {
    dbQuery = dbQuery.eq('gender', gender);
  }

  const { data: students } = await dbQuery;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Data Siswa</h2>
        <Link
          href="/students/new"
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition"
        >
          <Plus size={18} />
          <span>Tambah Siswa</span>
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap gap-3 items-end">
          <SearchInput placeholder="Cari nama atau NISN..." />
          <FilterSelect
            label="Kelas"
            paramKey="kelas"
            options={uniqueClasses.map((k) => ({ value: k, label: `Kelas ${k}` }))}
            placeholder="Semua Kelas"
          />
          <FilterSelect
            label="Jenis Kelamin"
            paramKey="gender"
            options={[
              { value: 'L', label: 'Laki-laki' },
              { value: 'P', label: 'Perempuan' },
            ]}
            placeholder="Semua"
          />
          {(kelas || gender || query) && (
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-slate-500 uppercase tracking-wide opacity-0">-</label>
              <Link
                href="/students"
                className="px-3 py-2 text-sm text-slate-500 hover:text-red-600 border border-slate-200 rounded-lg hover:border-red-200 transition bg-white"
              >
                Reset Filter
              </Link>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-sm border-b border-slate-100">
                <th className="px-6 py-4 font-medium">NISN</th>
                <th className="px-6 py-4 font-medium">Nama Siswa</th>
                <th className="px-6 py-4 font-medium">Kelas</th>
                <th className="px-6 py-4 font-medium">Jenis Kelamin</th>
                <th className="px-6 py-4 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {students && students.length > 0 ? (
                students.map((student: any) => (
                  <tr key={student.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition">
                    <td className="px-6 py-4 text-sm text-slate-600">{student.nisn}</td>
                    <td className="px-6 py-4 font-medium text-slate-800">{student.name}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{student.class}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {student.gender === 'L' ? 'Laki-laki' : student.gender === 'P' ? 'Perempuan' : student.gender}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/students/${student.id}`}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        Lihat Detail
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    {query || kelas || gender ? 'Tidak ada siswa yang sesuai filter.' : 'Belum ada data siswa.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
