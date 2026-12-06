import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth';
import { notFound } from 'next/navigation';
import { formatWIB as format } from '@/lib/wib';
import { id as localeId } from 'date-fns/locale';
import Link from 'next/link';
import { ArrowLeft, Package, Plus, AlertTriangle } from 'lucide-react';

export default async function MedicineDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole('admin', 'guru');
  const { id } = await params;
  const supabase = await createClient();

  const { data: medicine, error } = await supabase
    .from('medicines')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !medicine) notFound();

  const { data: batches } = await supabase
    .from('medicine_batches')
    .select('*')
    .eq('medicine_id', id)
    .order('expiry_date', { ascending: true });

  const activeBatches = (batches || []).filter(b => b.quantity > 0);
  const totalBatchStock = activeBatches.reduce((sum, b) => sum + b.quantity, 0);

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link href="/medicines" className="p-2 bg-white rounded-lg shadow-sm border border-slate-100 hover:bg-slate-50 transition">
          <ArrowLeft size={20} className="text-slate-600" />
        </Link>
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-slate-800">{medicine.name}</h2>
          <p className="text-slate-500 text-sm">{medicine.category} • {medicine.unit}</p>
        </div>
        <Link
          href={`/medicines/${id}/batches`}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition text-sm font-medium"
        >
          <Plus size={16} /> Kelola Batch
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Summary cards */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 text-center">
          <p className="text-sm text-slate-500 mb-2">Stok Total</p>
          <p className={`text-3xl font-bold ${medicine.stock <= medicine.min_threshold ? 'text-red-600' : 'text-emerald-600'}`}>
            {medicine.stock}
          </p>
          <p className="text-xs text-slate-500 mt-1">{medicine.unit}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 text-center">
          <p className="text-sm text-slate-500 mb-2">Batch Aktif</p>
          <p className="text-3xl font-bold text-blue-600">{activeBatches.length}</p>
          <p className="text-xs text-slate-500 mt-1">Stok batch: {totalBatchStock}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 text-center">
          <p className="text-sm text-slate-500 mb-2">Batas Minimum</p>
          <p className="text-3xl font-bold text-slate-700">{medicine.min_threshold}</p>
          <p className="text-xs text-slate-500 mt-1">{medicine.unit}</p>
        </div>
      </div>

      {/* Batches table */}
      <div className="mt-6 bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-semibold text-slate-800 flex items-center gap-2">
            <Package size={18} className="text-blue-600" /> Daftar Batch/Lot
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-sm border-b border-slate-100">
                <th className="px-6 py-3 font-medium">No. Lot</th>
                <th className="px-6 py-3 font-medium text-center">Stok</th>
                <th className="px-6 py-3 font-medium">Kedaluwarsa</th>
                <th className="px-6 py-3 font-medium">Diterima</th>
                <th className="px-6 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {batches && batches.length > 0 ? batches.map((batch: any) => {
                const isExpired = new Date(batch.expiry_date) < new Date();
                const daysLeft = Math.ceil((new Date(batch.expiry_date).getTime() - Date.now()) / 86400000);
                const isNearExpiry = daysLeft <= 30 && daysLeft > 0;

                return (
                  <tr key={batch.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition">
                    <td className="px-6 py-3 text-sm font-medium text-slate-800">{batch.lot_number || '-'}</td>
                    <td className="px-6 py-3 text-center">
                      <span className={`inline-flex items-center justify-center min-w-[3rem] px-2 py-1 rounded-full text-sm font-bold ${
                        batch.quantity === 0 ? 'bg-slate-100 text-slate-500' :
                        isExpired ? 'bg-red-100 text-red-700' :
                        'bg-emerald-100 text-emerald-700'
                      }`}>
                        {batch.quantity}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-sm text-slate-600">
                      {format(new Date(batch.expiry_date), 'dd MMM yyyy', { locale: localeId })}
                    </td>
                    <td className="px-6 py-3 text-sm text-slate-600">
                      {batch.received_at ? format(new Date(batch.received_at), 'dd MMM yyyy', { locale: localeId }) : '-'}
                    </td>
                    <td className="px-6 py-3">
                      {isExpired ? (
                        <span className="text-xs px-2 py-1 rounded-full bg-red-100 text-red-700 font-medium flex items-center gap-1 w-fit">
                          <AlertTriangle size={12} /> Expired
                        </span>
                      ) : isNearExpiry ? (
                        <span className="text-xs px-2 py-1 rounded-full bg-orange-100 text-orange-700 font-medium">
                          {daysLeft} hari lagi
                        </span>
                      ) : batch.quantity === 0 ? (
                        <span className="text-xs px-2 py-1 rounded-full bg-slate-100 text-slate-500 font-medium">Habis</span>
                      ) : (
                        <span className="text-xs px-2 py-1 rounded-full bg-emerald-100 text-emerald-700 font-medium">Aktif</span>
                      )}
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    Belum ada batch. <Link href={`/medicines/${id}/batches`} className="text-blue-600 hover:underline">Tambah batch pertama</Link>.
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
