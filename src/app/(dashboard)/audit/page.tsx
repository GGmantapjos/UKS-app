'use client';

import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, Shield } from 'lucide-react';
import { formatInTimeZone } from 'date-fns-tz';
import { id as localeId } from 'date-fns/locale';

import { PageHeader, SectionCard } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/form';
import { DataTable, type Row, type Tone } from '@/components/data-table';

const ACTION_META: Record<string, { label: string; tone: Tone }> = {
  create: { label: 'Buat', tone: 'success' },
  update: { label: 'Ubah', tone: 'info' },
  delete: { label: 'Hapus', tone: 'danger' },
  view: { label: 'Lihat', tone: 'neutral' },
  export: { label: 'Ekspor', tone: 'warning' },
};

const TABLE_LABELS: Record<string, string> = {
  students: 'Data Siswa',
  visits: 'Kunjungan',
  visit_medicines: 'Obat Kunjungan',
};

const PAGE_SIZE = 30;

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
      const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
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

  useEffect(() => {
    fetchLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filterTable, filterAction]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hasFilter = Boolean(filterTable || filterAction);

  const rows: Row[] = logs.map((log: any) => {
    const meta = ACTION_META[log.action] ?? { label: log.action || '-', tone: 'neutral' as Tone };
    return {
      id: log.id,
      time: {
        value: formatInTimeZone(new Date(log.created_at), 'Asia/Jakarta', 'dd MMM yyyy', {
          locale: localeId,
        }),
        sub: formatInTimeZone(new Date(log.created_at), 'Asia/Jakarta', 'HH:mm', {
          locale: localeId,
        }) + ' WIB',
        mono: true,
      },
      user: { value: log.user_name || '-', strong: true },
      action: { value: meta.label, badge: meta.tone },
      table: TABLE_LABELS[log.table_name] || log.table_name || '-',
      record: {
        value: log.record_id ? `${log.record_id.substring(0, 8)}…` : '—',
        mono: true,
        tone: 'neutral',
      },
    };
  });

  return (
    <div>
      <PageHeader
        eyebrow="Keamanan"
        title="Audit log"
        description={`Riwayat perubahan data sensitif · ${total} catatan tercatat.`}
      />

      <SectionCard
        title="Aktivitas terbaru"
        description="Catatan dibuat otomatis saat data penting diubah."
        actions={
          hasFilter ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setFilterTable('');
                setFilterAction('');
                setPage(1);
              }}
            >
              <RotateCcw className="size-3.5" />
              Reset
            </Button>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <Shield className="size-3.5" />
              Read-only
            </span>
          )
        }
        bodyClassName="p-0"
      >
        <DataTable
          rows={rows}
          mobilePrimary="time"
          pageSize={PAGE_SIZE}
          plain
          emptyTitle="Belum ada catatan audit"
          emptyDescription="Aktivitas perubahan data akan muncul di sini."
          toolbar={
            <div className="flex flex-wrap items-end gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] font-medium tracking-[0.06em] text-muted-foreground uppercase">
                  Tabel
                </span>
                <Select
                  value={filterTable}
                  onChange={(e) => {
                    setFilterTable(e.target.value);
                    setPage(1);
                  }}
                  className="h-9 w-44 bg-card"
                >
                  <option value="">Semua tabel</option>
                  <option value="students">Data Siswa</option>
                  <option value="visits">Kunjungan</option>
                  <option value="visit_medicines">Obat Kunjungan</option>
                </Select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] font-medium tracking-[0.06em] text-muted-foreground uppercase">
                  Aksi
                </span>
                <Select
                  value={filterAction}
                  onChange={(e) => {
                    setFilterAction(e.target.value);
                    setPage(1);
                  }}
                  className="h-9 w-40 bg-card"
                >
                  <option value="">Semua aksi</option>
                  <option value="create">Buat</option>
                  <option value="update">Ubah</option>
                  <option value="delete">Hapus</option>
                </Select>
              </label>
            </div>
          }
          columns={[
            { key: 'time', header: 'Waktu', width: '150px' },
            { key: 'user', header: 'Pengguna' },
            { key: 'action', header: 'Aksi', width: '110px' },
            { key: 'table', header: 'Tabel', hideBelow: 'sm' },
            { key: 'record', header: 'ID Rekaman', hideBelow: 'md', hideOnCard: true },
          ]}
        />

        {totalPages > 1 ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 px-5 py-3.5">
            <p className="text-xs text-muted-foreground">
              Halaman <span className="num font-medium text-foreground">{page}</span> dari{' '}
              <span className="num font-medium text-foreground">{totalPages}</span>
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="size-4" />
                Sebelumnya
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Selanjutnya
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        ) : null}
      </SectionCard>
    </div>
  );
}
