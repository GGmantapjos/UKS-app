'use client';

import { useState, useEffect } from 'react';
import { Shield, Search, Filter } from 'lucide-react';
import { formatInTimeZone } from 'date-fns-tz';
import { id as localeId } from 'date-fns/locale';

const ACTION_LABELS: Record<string, string> = {
  create: '➕ Buat',
  update: '✏️ Ubah',
  delete: '🗑️ Hapus',
  view: '👁️ Lihat',
  export: '📤 Export',
};

const TABLE_LABELS: Record<string, string> = {
  students: 'Data Siswa',
  visits: 'Kunjungan',
  visit_medicines: 'Obat Kunjungan',
};

export default function AuditPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filterTable, setFilterTable] = useState('');
  const [filterAction, setFilterAction] = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '30' });
      if (filterTable) params.set('table', filterTable);
      if (filterAction) params.set('action', filterAction);

      const res = await fetch(`/api/audit?${params}`);
      const data = await res.json();
      setLogs(data.logs || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLogs(); }, [page, filterTable, filterAction]);

  const totalPages = Math.ceil(total / 30);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Shield size={24} className="text-purple-600" /> Audit Log
          </h2>
          <p className="text-slate-500 mt-1">Riwayat perubahan data sensitif ({total} catatan)</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap gap-3 items-end">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Tabel</label>
            <select
              value={filterTable}
              onChange={e => { setFilterTable(e.target.value); setPage(1); }}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Semua Tabel</option>
              <option value="students">Data Siswa</option>
              <option value="visits">Kunjungan</option>
              <option value="visit_medicines">Obat Kunjungan</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Aksi</label>
            <select
              value={filterAction}
              onChange={e => { setFilterAction(e.target.value); setPage(1); }}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Semua Aksi</option>
              <option value="create">Buat</option>
              <option value="update">Ubah</option>
              <option value="delete">Hapus</option>
            </select>
          </div>
          {(filterTable || filterAction) && (
            <button
              onClick={() => { setFilterTable(''); setFilterAction(''); setPage(1); }}
              className="px-3 py-2 text-sm text-slate-500 hover:text-red-600 border border-slate-200 rounded-lg hover:border-red-200 transition bg-white"
            >
              Reset
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-sm border-b border-slate-100">
                <th className="px-6 py-4 font-medium">Waktu</th>
                <th className="px-6 py-4 font-medium">User</th>
                <th className="px-6 py-4 font-medium">Aksi</th>
                <th className="px-6 py-4 font-medium">Tabel</th>
                <th className="px-6 py-4 font-medium">Detail</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">Memuat...</td>
                </tr>
              ) : logs.length > 0 ? (
                logs.map((log: any) => (
                  <tr key={log.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition">
                    <td className="px-6 py-4 text-sm text-slate-600 whitespace-nowrap">
                      {formatInTimeZone(new Date(log.created_at), 'Asia/Jakarta', 'dd MMM yyyy HH:mm', { locale: localeId })}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-800 font-medium">{log.user_name || '-'}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        log.action === 'create' ? 'bg-emerald-100 text-emerald-700' :
                        log.action === 'update' ? 'bg-blue-100 text-blue-700' :
                        log.action === 'delete' ? 'bg-red-100 text-red-700' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {ACTION_LABELS[log.action] || log.action}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">{TABLE_LABELS[log.table_name] || log.table_name}</td>
                    <td className="px-6 py-4 text-xs text-slate-500 max-w-xs truncate">
                      {log.record_id?.substring(0, 8)}...
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    Belum ada catatan audit.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-slate-100 flex justify-between items-center">
            <p className="text-sm text-slate-500">Hal. {page} dari {totalPages}</p>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(p => p - 1)}
                className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                ← Sebelumnya
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(p => p + 1)}
                className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                Selanjutnya →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
