import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { SearchInput } from '@/components/SearchInput';
import { Plus } from 'lucide-react';

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const query = (await searchParams).q;
  const supabase = await createClient();

  let dbQuery = supabase
    .from('students')
    .select('*')
    .order('name');

  if (query) {
    dbQuery = dbQuery.or(`name.ilike.%${query}%,nisn.ilike.%${query}%`);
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
        <div className="p-4 border-b border-slate-100 flex gap-4">
          <SearchInput placeholder="Cari nama atau NISN..." />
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
                    Belum ada data siswa.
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
