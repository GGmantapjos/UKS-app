import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { SearchInput } from '@/components/SearchInput';

export default async function VisitsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const query = (await searchParams).q;
  const supabase = await createClient();

  // Fetch Kunjungan + Student info
  let dbQuery = supabase
    .from('visits')
    .select(`
      *,
      students ( name, class, nisn ),
      handled_by ( full_name )
    `)
    .order('visit_date', { ascending: false });

  if (query) {
    dbQuery = dbQuery.or(`complaint.ilike.%${query}%,diagnosis.ilike.%${query}%`);
  }

  const { data: visits } = await dbQuery;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Log Kunjungan UKS</h2>
        <Link 
          href="/visits/new" 
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition"
        >
          <Plus size={18} />
          <span>Catat Kunjungan</span>
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex gap-4">
          <SearchInput placeholder="Cari keluhan atau diagnosa..." />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-sm border-b border-slate-100">
                <th className="px-6 py-4 font-medium">Waktu</th>
                <th className="px-6 py-4 font-medium">Siswa</th>
                <th className="px-6 py-4 font-medium">Keluhan Utama</th>
                <th className="px-6 py-4 font-medium">Penanganan</th>
                <th className="px-6 py-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {visits && visits.length > 0 ? (
                visits.map((visit: any) => (
                  <tr key={visit.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition">
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {format(new Date(visit.visit_date), 'dd MMM yyyy, HH:mm', { locale: localeId })}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-800">{(visit.students as any)?.name}</p>
                      <p className="text-xs text-slate-500">Kelas {(visit.students as any)?.class}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-800">{visit.complaint}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {visit.action_taken || '-'}
                      {visit.handled_by && <span className="block text-xs text-slate-400 mt-1">Oleh: {(visit.handled_by as any).full_name}</span>}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        visit.status === 'handled' ? 'bg-emerald-100 text-emerald-700' :
                        visit.status === 'pending' ? 'bg-orange-100 text-orange-700' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {visit.status === 'handled' ? 'Selesai' : 
                         visit.status === 'pending' ? 'Dirawat' : 'Dirujuk'}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    Belum ada log kunjungan.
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
