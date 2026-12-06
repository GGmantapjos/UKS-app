import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth';
import Link from 'next/link';
import { Plus, AlertTriangle, Package } from 'lucide-react';
import { formatWIB as format } from '@/lib/wib';
import { id as localeId } from 'date-fns/locale';
import { SearchInput } from '@/components/SearchInput';
import { FilterSelect } from '@/components/FilterSelect';

export default async function MedicinesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kategori?: string; satuan?: string; jenis?: string }>;
}) {
  await requireRole('admin', 'guru');

  const params = await searchParams;
  const query = params.q;
  const kategori = params.kategori;
  const satuan = params.satuan;
  const jenis = params.jenis;

  const supabase = await createClient();

  // Fetch all medicines to get unique filter values
  const { data: allMedicines } = await supabase
    .from('medicines')
    .select('category, unit, type')
    .order('name');

  const uniqueCategories = [...new Set((allMedicines || []).map((m) => m.category).filter(Boolean))].sort();
  const uniqueUnits = [...new Set((allMedicines || []).map((m) => m.unit).filter(Boolean))].sort();
  const uniqueTypes = [...new Set((allMedicines || []).map((m: any) => m.type).filter(Boolean))].sort();

  let dbQuery = supabase.from('medicines').select('*').order('name');

  if (query) {
    dbQuery = dbQuery.or(`name.ilike.%${query}%,category.ilike.%${query}%`);
  }
  if (kategori) {
    dbQuery = dbQuery.eq('category', kategori);
  }
  if (satuan) {
    dbQuery = dbQuery.eq('unit', satuan);
  }
  if (jenis && uniqueTypes.length > 0) {
    dbQuery = (dbQuery as any).eq('type', jenis);
  }

  const { data: medicines } = await dbQuery;
  const lowStockMeds = medicines?.filter((m) => m.stock <= m.min_threshold) || [];

  const hasFilter = query || kategori || satuan || jenis;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Inventaris Obat</h2>
        <Link
          href="/medicines/new"
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition"
        >
          <Plus size={18} />
          <span>Tambah Obat</span>
        </Link>
      </div>

      {lowStockMeds.length > 0 && (
        <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-xl flex items-start gap-4 shadow-sm">
          <div className="bg-orange-100 p-2 rounded-lg text-orange-600 mt-0.5">
            <AlertTriangle size={20} />
          </div>
          <div>
            <h3 className="font-semibold text-orange-800">Peringatan Stok Menipis</h3>
            <p className="text-sm text-orange-700 mt-1">
              Terdapat {lowStockMeds.length} macam obat yang stoknya berada di bawah batas minimum (sebaiknya segera disuplai).
            </p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap gap-3 items-end">
          <SearchInput placeholder="Cari nama atau kategori obat..." />
          <FilterSelect
            label="Kategori"
            paramKey="kategori"
            options={uniqueCategories.map((k) => ({ value: k, label: k }))}
            placeholder="Semua Kategori"
          />
          <FilterSelect
            label="Satuan"
            paramKey="satuan"
            options={uniqueUnits.map((u) => ({ value: u, label: u }))}
            placeholder="Semua Satuan"
          />
          {uniqueTypes.length > 0 && (
            <FilterSelect
              label="Jenis Obat"
              paramKey="jenis"
              options={uniqueTypes.map((t) => ({ value: t, label: t }))}
              placeholder="Semua Jenis"
            />
          )}
          {hasFilter && (
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-slate-500 uppercase tracking-wide opacity-0">-</label>
              <Link
                href="/medicines"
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
                <th className="px-6 py-4 font-medium">Nama Obat</th>
                <th className="px-6 py-4 font-medium">Kategori</th>
                <th className="px-6 py-4 font-medium text-center">Stok</th>
                <th className="px-6 py-4 font-medium">Satuan</th>
                <th className="px-6 py-4 font-medium">Batas Minimal</th>
                <th className="px-6 py-4 font-medium">Kedaluwarsa</th>
              </tr>
            </thead>
            <tbody>
              {medicines && medicines.length > 0 ? (
                medicines.map((medicine: any) => {
                  const isLowStock = medicine.stock <= medicine.min_threshold;
                  const isCritical = medicine.stock === 0;

                  return (
                    <tr key={medicine.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition">
                      <td className="px-6 py-4">
                        <Link href={`/medicines/${medicine.id}`} className="font-medium text-blue-600 hover:text-blue-800 hover:underline transition">
                          {medicine.name}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded-md text-xs">
                          {medicine.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span
                          className={`inline-flex items-center justify-center min-w-[3rem] px-2 py-1 rounded-full text-sm font-bold ${
                            isCritical
                              ? 'bg-red-100 text-red-700'
                              : isLowStock
                              ? 'bg-orange-100 text-orange-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {medicine.stock}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">{medicine.unit}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{medicine.min_threshold}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {medicine.expiry_date
                          ? format(new Date(medicine.expiry_date), 'dd MMM yyyy', { locale: localeId })
                          : '-'}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                    {hasFilter ? 'Tidak ada obat yang sesuai filter.' : 'Belum ada data inventaris obat.'}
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
