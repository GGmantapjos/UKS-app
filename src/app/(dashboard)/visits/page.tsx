import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth';
import Link from 'next/link';
import { Plus, Pencil, Eye, CheckCircle, Clock } from 'lucide-react';
import { formatWIB as format } from '@/lib/wib';
import { id as localeId } from 'date-fns/locale';
import { SearchInput } from '@/components/SearchInput';
import { FilterSelect } from '@/components/FilterSelect';
import DateInput from './DateInput';

export default async function VisitsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; dari?: string; hingga?: string; kelas?: string }>;
}) {
  await requireRole('admin', 'guru');

  const params = await searchParams;
  const query = params.q;
  const status = params.status;
  const dari = params.dari;
  const hingga = params.hingga;
  const kelas = params.kelas;

  const supabase = await createClient();

  // Fetch unique classes for filter
  const { data: allStudents } = await supabase
    .from('students')
    .select('class')
    .order('class');
  const uniqueClasses = [...new Set((allStudents || []).map((s) => s.class).filter(Boolean))].sort();

  let dbQuery = supabase
    .from('visits')
    .select(`
      *,
      students ( name, class, nisn ),
      handled_by ( full_name ),
      parent_confirmations ( confirmed_at )
    `)
    .order('visit_date', { ascending: false });

  if (query) {
    dbQuery = dbQuery.or(`complaint.ilike.%${query}%,diagnosis.ilike.%${query}%`);
  }
  if (status) {
    dbQuery = dbQuery.eq('status', status);
  }
  if (dari) {
    dbQuery = dbQuery.gte('visit_date', dari);
  }
  if (hingga) {
    // Add one day to hingga so the date is inclusive
    const hinggaDate = new Date(hingga);
    hinggaDate.setDate(hinggaDate.getDate() + 1);
    dbQuery = dbQuery.lt('visit_date', hinggaDate.toISOString().split('T')[0]);
  }

  const { data: visits } = await dbQuery;

  // Filter by kelas in JS since it's nested
  const filteredVisits = kelas
    ? (visits || []).filter((v: any) => v.students?.class === kelas)
    : visits || [];

  const hasFilter = query || status || dari || hingga || kelas;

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
        <div className="p-4 border-b border-slate-100 flex flex-wrap gap-3 items-end">
          <SearchInput placeholder="Cari keluhan atau diagnosa..." />
          <FilterSelect
            label="Status"
            paramKey="status"
            options={[
              { value: 'pending', label: 'Dirawat' },
              { value: 'handled', label: 'Selesai' },
              { value: 'referred', label: 'Dirujuk' },
            ]}
            placeholder="Semua Status"
          />
          <FilterSelect
            label="Kelas"
            paramKey="kelas"
            options={uniqueClasses.map((k) => ({ value: k, label: `Kelas ${k}` }))}
            placeholder="Semua Kelas"
          />
          {/* Date range filter */}
          <DateRangeFilter dari={dari} hingga={hingga} />
          {hasFilter && (
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-slate-500 uppercase tracking-wide opacity-0">-</label>
              <Link
                href="/visits"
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
                <th className="px-6 py-4 font-medium">Waktu</th>
                <th className="px-6 py-4 font-medium">Siswa</th>
                <th className="px-6 py-4 font-medium">Keluhan Utama</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-center">Konfirmasi</th>
                <th className="px-6 py-4 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredVisits.length > 0 ? (
                filteredVisits.map((visit: any) => (
                  <tr key={visit.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition">
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {format(new Date(visit.visit_date), 'dd MMM yyyy, HH:mm', { locale: localeId })}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-800">{(visit.students as any)?.name}</p>
                      <p className="text-xs text-slate-500">Kelas {(visit.students as any)?.class}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-800">{visit.complaint}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${
                          visit.status === 'handled'
                            ? 'bg-emerald-100 text-emerald-700'
                            : visit.status === 'pending'
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {visit.status === 'handled'
                          ? 'Selesai'
                          : visit.status === 'pending'
                          ? 'Dirawat'
                          : 'Dirujuk'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {visit.status === 'referred' ? (
                        (visit.parent_confirmations as any)?.confirmed_at ? (
                          <span className="text-emerald-600" title="Dikonfirmasi"><CheckCircle size={18} /></span>
                        ) : (
                          <span className="text-orange-500" title="Menunggu"><Clock size={18} /></span>
                        )
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/visits/${visit.id}`}
                          className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 font-medium px-2 py-1.5 rounded-lg hover:bg-blue-50 transition"
                        >
                          <Eye size={14} />
                          Detail
                        </Link>
                        <Link
                          href={`/visits/${visit.id}/edit`}
                          className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 font-medium px-2 py-1.5 rounded-lg hover:bg-slate-100 transition"
                        >
                          <Pencil size={14} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                    {hasFilter ? 'Tidak ada kunjungan yang sesuai filter.' : 'Belum ada log kunjungan.'}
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

// Simple server-rendered date range filter using forms + links
function DateRangeFilter({ dari, hingga }: { dari?: string; hingga?: string }) {
  return (
    <div className="flex gap-2 items-end">
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Tanggal Dari</label>
        <DateInput paramKey="dari" value={dari} />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Hingga</label>
        <DateInput paramKey="hingga" value={hingga} />
      </div>
    </div>
  );
}
