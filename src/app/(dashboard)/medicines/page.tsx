import Link from 'next/link';
import { AlertTriangle, Package, Plus, RotateCcw, Upload } from 'lucide-react';
import { id as localeId } from 'date-fns/locale';

import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth';
import { formatWIB as format } from '@/lib/wib';
import { PageHeader } from '@/components/ui/page-header';
import { buttonVariants } from '@/components/ui/button-styles';
import { DataTable, type Row } from '@/components/data-table';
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

  const { data: allMedicines } = await supabase
    .from('medicines')
    .select('category, unit, type')
    .order('name');

  const uniqueCategories = [
    ...new Set((allMedicines || []).map((m) => m.category).filter(Boolean)),
  ].sort() as string[];
  const uniqueUnits = [
    ...new Set((allMedicines || []).map((m) => m.unit).filter(Boolean)),
  ].sort() as string[];
  const uniqueTypes = [
    ...new Set((allMedicines || []).map((m: any) => m.type).filter(Boolean)),
  ].sort() as string[];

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
  const hasFilter = Boolean(query || kategori || satuan || jenis);

  const rows: Row[] = (medicines || []).map((medicine: any) => {
    const expired = medicine.expiry_date
      ? new Date(medicine.expiry_date).getTime() < Date.now()
      : false;
    const stockTone =
      medicine.stock === 0 ? 'danger' : medicine.stock <= medicine.min_threshold ? 'warning' : 'success';

    return {
      id: medicine.id,
      name: { value: medicine.name, href: `/medicines/${medicine.id}`, strong: true },
      category: medicine.category ? { value: medicine.category, badge: 'neutral' } : null,
      stock: { value: Number(medicine.stock), badge: stockTone },
      unit: medicine.unit || null,
      min: { value: Number(medicine.min_threshold), mono: true },
      expiry: medicine.expiry_date
        ? {
            value: format(new Date(medicine.expiry_date), 'dd MMM yyyy', { locale: localeId }),
            tone: expired ? 'danger' : 'neutral',
            sub: expired ? 'Sudah kedaluwarsa' : undefined,
          }
        : null,
      actions: {
        actions: [{ href: `/medicines/${medicine.id}`, label: 'Detail', icon: 'eye' }],
      },
    };
  });

  return (
    <div>
      <PageHeader
        eyebrow="Data Master"
        title="Inventaris Obat"
        description={`${rows.length} jenis obat tercatat${
          lowStockMeds.length > 0 ? ` · ${lowStockMeds.length} perlu restock` : ''
        }.`}
        actions={
          <>
            <Link href="/medicines/import" className={buttonVariants({ variant: 'outline' })}>
              <Upload className="size-4" />
              Impor Excel
            </Link>
            <Link href="/medicines/new" className={buttonVariants()}>
              <Plus className="size-4" />
              Tambah Obat
            </Link>
          </>
        }
      />

      {lowStockMeds.length > 0 ? (
        <div className="mb-4 flex items-start gap-3 rounded-[var(--radius)] border border-warning/30 bg-warning/[0.07] p-4">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-warning/20 text-warning-foreground dark:text-warning">
            <AlertTriangle className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">Stok menipis</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {lowStockMeds.length} obat berada di bawah batas minimum dan sebaiknya segera
              disuplai.
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {lowStockMeds.slice(0, 4).map((m) => (
                <Link
                  key={m.id}
                  href={`/medicines/${m.id}`}
                  className="rounded-full border border-warning/30 bg-card px-2 py-0.5 text-xs font-medium text-foreground transition-colors hover:border-warning/60"
                >
                  {m.name} · {m.stock}
                </Link>
              ))}
              {lowStockMeds.length > 4 ? (
                <span className="px-1 text-xs text-muted-foreground">
                  +{lowStockMeds.length - 4} lainnya
                </span>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      <DataTable
        rows={rows}
        mobilePrimary="name"
        searchPlaceholder="Cari nama atau kategori obat..."
        emptyTitle={hasFilter ? 'Tidak ada obat yang sesuai filter' : 'Belum ada data obat'}
        emptyDescription={
          hasFilter
            ? 'Coba ubah atau reset filter di atas.'
            : 'Tambahkan obat untuk mulai memantau stok dan tanggal kedaluwarsa.'
        }
        emptyAction={hasFilter ? undefined : { href: '/medicines/new', label: 'Tambah obat' }}
        columns={[
          { key: 'name', header: 'Nama Obat' },
          { key: 'category', header: 'Kategori', hideBelow: 'sm' },
          { key: 'stock', header: 'Stok', align: 'center', width: '90px' },
          { key: 'unit', header: 'Satuan', hideBelow: 'md', width: '100px' },
          { key: 'min', header: 'Min.', align: 'center', hideBelow: 'lg', width: '80px' },
          { key: 'expiry', header: 'Kedaluwarsa', hideBelow: 'sm' },
          { key: 'actions', header: 'Aksi', align: 'right', sortable: false, width: '90px' },
        ]}
        toolbar={
          <>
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
            {uniqueTypes.length > 0 ? (
              <FilterSelect
                label="Jenis"
                paramKey="jenis"
                options={uniqueTypes.map((t) => ({ value: t, label: t }))}
                placeholder="Semua Jenis"
              />
            ) : null}
            {hasFilter ? (
              <Link
                href="/medicines"
                className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-[10px] px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <RotateCcw className="size-3.5" />
                Reset
              </Link>
            ) : (
              <span className="mt-4 inline-flex h-10 items-center gap-1.5 px-1 text-xs text-muted-foreground">
                <Package className="size-3.5" />
                {rows.length} jenis
              </span>
            )}
          </>
        }
      />
    </div>
  );
}
