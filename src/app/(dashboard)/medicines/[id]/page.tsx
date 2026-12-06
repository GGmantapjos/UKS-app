import Link from 'next/link';
import { notFound } from 'next/navigation';
import { id as localeId } from 'date-fns/locale';
import {
  AlertTriangle,
  ArrowLeft,
  Boxes,
  CalendarClock,
  Package,
  PackagePlus,
  Pill,
} from 'lucide-react';

import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth';
import { formatWIB as format } from '@/lib/wib';
import { PageHeader, SectionCard } from '@/components/ui/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { buttonVariants } from '@/components/ui/button-styles';
import { DataTable, type Row } from '@/components/data-table';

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

  const activeBatches = (batches || []).filter((b) => b.quantity > 0);
  const totalBatchStock = activeBatches.reduce((sum, b) => sum + b.quantity, 0);
  const isLow = medicine.stock <= medicine.min_threshold;

  const rows: Row[] = (batches || []).map((batch: any) => {
    const isExpired = new Date(batch.expiry_date) < new Date();
    const daysLeft = Math.ceil(
      (new Date(batch.expiry_date).getTime() - Date.now()) / 86400000
    );
    const isNearExpiry = daysLeft <= 30 && daysLeft > 0;

    const status = isExpired
      ? { value: 'Kedaluwarsa', badge: 'danger' as const }
      : isNearExpiry
        ? { value: `${daysLeft} hari lagi`, badge: 'warning' as const }
        : batch.quantity === 0
          ? { value: 'Habis', badge: 'neutral' as const }
          : { value: 'Aktif', badge: 'success' as const };

    return {
      id: batch.id,
      lot: {
        value: batch.lot_number || 'Tanpa lot',
        mono: true,
        strong: true,
      },
      quantity: {
        value: Number(batch.quantity),
        badge:
          batch.quantity === 0
            ? ('neutral' as const)
            : isExpired
              ? ('danger' as const)
              : ('success' as const),
      },
      expiry: {
        value: format(new Date(batch.expiry_date), 'dd MMM yyyy', { locale: localeId }),
        tone: isExpired ? ('danger' as const) : ('neutral' as const),
      },
      received: batch.received_at
        ? format(new Date(batch.received_at), 'dd MMM yyyy', { locale: localeId })
        : null,
      status,
    };
  });

  return (
    <div>
      <PageHeader
        eyebrow="Inventaris"
        title={medicine.name}
        description={`${medicine.category || 'Tanpa kategori'} · ${medicine.unit}`}
        actions={
          <>
            <Link href="/medicines" className={buttonVariants({ variant: 'ghost' })}>
              <ArrowLeft className="size-4" />
              Kembali
            </Link>
            <Link href={`/medicines/${id}/batches`} className={buttonVariants()}>
              <PackagePlus className="size-4" />
              Tambah batch
            </Link>
          </>
        }
      />

      {isLow ? (
        <div className="mb-4 flex items-start gap-3 rounded-[var(--radius)] border border-warning/30 bg-warning/[0.07] p-4">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-warning/20 text-warning-foreground dark:text-warning">
            <AlertTriangle className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">Stok di bawah batas minimum</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Tersisa {medicine.stock} {medicine.unit} dari batas minimum{' '}
              {medicine.min_threshold} {medicine.unit}. Segera lakukan pengadaan.
            </p>
          </div>
        </div>
      ) : null}

      <div className="stagger grid gap-3 sm:grid-cols-3">
        <StatCard
          label="Stok Total"
          value={Number(medicine.stock)}
          icon={<Pill className="size-4" />}
          hint={medicine.unit}
          tone={isLow ? 'danger' : 'success'}
        />
        <StatCard
          label="Batch Aktif"
          value={activeBatches.length}
          icon={<Boxes className="size-4" />}
          hint={`${totalBatchStock} ${medicine.unit} dari batch`}
          tone="primary"
        />
        <StatCard
          label="Batas Minimum"
          value={Number(medicine.min_threshold)}
          icon={<Package className="size-4" />}
          hint={medicine.unit}
          tone="neutral"
        />
      </div>

      {medicine.description ? (
        <div className="mt-4 rounded-[var(--radius)] border border-border/70 bg-card p-4 text-sm text-muted-foreground shadow-soft">
          <span className="font-medium text-foreground">Catatan: </span>
          {medicine.description}
        </div>
      ) : null}

      <div className="mt-4">
        <SectionCard
          title="Daftar batch / lot"
          description={`${(batches || []).length} batch tercatat · diurutkan berdasarkan kedaluwarsa`}
          actions={
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarClock className="size-3.5" />
              {activeBatches.length} aktif
            </span>
          }
          bodyClassName="p-0"
        >
          <DataTable
            rows={rows}
            mobilePrimary="lot"
            searchPlaceholder="Cari nomor lot..."
            pageSize={10}
            pageSizeOptions={[10, 25, 50]}
            emptyTitle="Belum ada batch"
            emptyDescription="Tambahkan batch pertama untuk mencatat stok masuk dan kedaluwarsa."
            emptyAction={{ href: `/medicines/${id}/batches`, label: 'Tambah batch' }}
            plain
            columns={[
              { key: 'lot', header: 'No. Lot', width: '150px' },
              { key: 'quantity', header: 'Stok', align: 'center', width: '90px' },
              { key: 'expiry', header: 'Kedaluwarsa' },
              { key: 'received', header: 'Diterima', hideBelow: 'sm' },
              { key: 'status', header: 'Status', width: '140px' },
            ]}
          />
        </SectionCard>
      </div>
    </div>
  );
}
