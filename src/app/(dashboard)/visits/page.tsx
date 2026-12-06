import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { id as localeId } from 'date-fns/locale';

import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth';
import { formatWIB as format } from '@/lib/wib';
import { cn } from '@/lib/utils';
import { PageHeader } from '@/components/ui/page-header';
import { buttonVariants } from '@/components/ui/button-styles';
import { DataTable, type Row } from '@/components/data-table';
import { FilterSelect } from '@/components/FilterSelect';
import { SearchInput } from '@/components/SearchInput';
import DateInput from './DateInput';

const PAGE_SIZE = 20;

const statusLabel: Record<string, string> = {
  handled: 'Selesai',
  pending: 'Dirawat',
  referred: 'Dirujuk',
};

const statusTone: Record<string, 'success' | 'warning' | 'danger'> = {
  handled: 'success',
  pending: 'warning',
  referred: 'danger',
};

export default async function VisitsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    status?: string;
    dari?: string;
    hingga?: string;
    kelas?: string;
    page?: string;
  }>;
}) {
  await requireRole('admin', 'guru');

  const params = await searchParams;
  const query = params.q;
  const status = params.status;
  const dari = params.dari;
  const hingga = params.hingga;
  const kelas = params.kelas;
  const page = Math.max(1, Number(params.page) || 1);

  const supabase = await createClient();

  const { data: allStudents } = await supabase.from('students').select('class').order('class');
  const uniqueClasses = [
    ...new Set((allStudents || []).map((s) => s.class).filter(Boolean)),
  ].sort() as string[];

  const studentJoin = kelas
    ? 'students!inner ( name, class, nisn )'
    : 'students ( name, class, nisn )';

  let dbQuery = supabase
    .from('visits')
    .select(
      `
      *,
      ${studentJoin},
      handled_by ( full_name ),
      parent_confirmations ( confirmed_at )
    `,
      { count: 'exact' }
    )
    .order('visit_date', { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  if (query) {
    dbQuery = dbQuery.or(`complaint.ilike.%${query}%,diagnosis.ilike.%${query}%`);
  }
  if (status) {
    dbQuery = dbQuery.eq('status', status);
  }
  if (kelas) {
    dbQuery = dbQuery.eq('students.class', kelas);
  }
  if (dari) {
    dbQuery = dbQuery.gte('visit_date', dari);
  }
  if (hingga) {
    const hinggaDate = new Date(hingga);
    hinggaDate.setDate(hinggaDate.getDate() + 1);
    dbQuery = dbQuery.lt('visit_date', hinggaDate.toISOString().split('T')[0]);
  }

  const { data: visits, count } = await dbQuery;

  const totalCount = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const hasFilter = Boolean(query || status || dari || hingga || kelas);

  const buildPageHref = (target: number) => {
    const sp = new URLSearchParams();
    if (query) sp.set('q', query);
    if (status) sp.set('status', status);
    if (kelas) sp.set('kelas', kelas);
    if (dari) sp.set('dari', dari);
    if (hingga) sp.set('hingga', hingga);
    if (target > 1) sp.set('page', String(target));
    const qs = sp.toString();
    return qs ? `/visits?${qs}` : '/visits';
  };

  const rows: Row[] = (visits || []).map((visit: any) => {
    const student = visit.students as any;
    const confirmation = Array.isArray(visit.parent_confirmations)
      ? visit.parent_confirmations[0]
      : visit.parent_confirmations;
    const confirmed = Boolean(confirmation?.confirmed_at);

    return {
      id: visit.id,
      time: {
        value: format(new Date(visit.visit_date), 'dd MMM yyyy', { locale: localeId }),
        sub: format(new Date(visit.visit_date), 'HH:mm', { locale: localeId }) + ' WIB',
        mono: true,
      },
      student: {
        value: student?.name || 'Tidak diketahui',
        sub: student?.class ? `Kelas ${student.class}` : undefined,
        href: `/visits/${visit.id}`,
        strong: true,
      },
      complaint: visit.complaint || null,
      status: {
        value: statusLabel[visit.status] || visit.status,
        badge: statusTone[visit.status] || 'neutral',
      },
      confirmation:
        visit.status === 'referred'
          ? confirmed
            ? { value: 'Terkonfirmasi', badge: 'success' }
            : { value: 'Menunggu', badge: 'warning' }
          : { value: '-', tone: 'neutral' },
      actions: {
        actions: [
          { href: `/visits/${visit.id}`, label: 'Detail', icon: 'eye' },
          { href: `/visits/${visit.id}/edit`, label: 'Ubah', icon: 'pencil' },
        ],
      },
    };
  });

  return (
    <div>
      <PageHeader
        eyebrow="Layanan"
        title="Log Kunjungan UKS"
        description={`${totalCount} kunjungan tercatat. Pantau status penanganan dan konfirmasi orang tua.`}
        actions={
          <Link href="/visits/new" className={buttonVariants()}>
            <Plus className="size-4" />
            Catat Kunjungan
          </Link>
        }
      />

      <DataTable
        rows={rows}
        mobilePrimary="student"
        searchable={false}
        hidePagination
        pageSize={PAGE_SIZE}
        emptyTitle={hasFilter ? 'Tidak ada kunjungan yang sesuai filter' : 'Belum ada log kunjungan'}
        emptyDescription={
          hasFilter
            ? 'Coba ubah rentang tanggal atau reset filter.'
            : 'Kunjungan yang dicatat akan muncul di sini beserta status penanganannya.'
        }
        emptyAction={hasFilter ? undefined : { href: '/visits/new', label: 'Catat kunjungan' }}
        columns={[
          { key: 'time', header: 'Waktu', width: '120px' },
          { key: 'student', header: 'Siswa' },
          { key: 'complaint', header: 'Keluhan Utama' },
          { key: 'status', header: 'Status', width: '110px' },
          { key: 'confirmation', header: 'Konfirmasi', hideBelow: 'md', width: '130px' },
          { key: 'actions', header: 'Aksi', align: 'right', sortable: false, width: '170px' },
        ]}
        toolbar={
          <>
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
            <div className="flex items-end gap-2">
              <label className="inline-flex flex-col gap-1">
                <span className="px-0.5 text-[10px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                  Dari
                </span>
                <DateInput paramKey="dari" value={dari} />
              </label>
              <label className="inline-flex flex-col gap-1">
                <span className="px-0.5 text-[10px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                  Hingga
                </span>
                <DateInput paramKey="hingga" value={hingga} />
              </label>
            </div>
            <div className="flex w-full flex-wrap items-end gap-2 lg:w-auto">
              <SearchInput placeholder="Cari keluhan atau diagnosis..." />
              {hasFilter ? (
                <Link
                  href="/visits"
                  className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-[10px] px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <RotateCcw className="size-3.5" />
                  Reset
                </Link>
              ) : (
                <span className="mt-4 inline-flex h-10 items-center gap-1.5 px-1 text-xs text-muted-foreground">
                  <ClipboardList className="size-3.5" />
                  {totalCount} kunjungan
                </span>
              )}
            </div>
          </>
        }
      />

      {totalPages > 1 ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            Halaman <span className="num font-medium text-foreground">{currentPage}</span> dari{' '}
            <span className="num font-medium text-foreground">{totalPages}</span>
          </p>
          <div className="flex items-center gap-2">
            {currentPage > 1 ? (
              <Link
                href={buildPageHref(currentPage - 1)}
                className={buttonVariants({ variant: 'outline', size: 'sm' })}
              >
                <ChevronLeft className="size-4" />
                Sebelumnya
              </Link>
            ) : (
              <span
                className={cn(
                  buttonVariants({ variant: 'outline', size: 'sm' }),
                  'pointer-events-none opacity-40'
                )}
              >
                <ChevronLeft className="size-4" />
                Sebelumnya
              </span>
            )}

            {currentPage < totalPages ? (
              <Link
                href={buildPageHref(currentPage + 1)}
                className={buttonVariants({ variant: 'outline', size: 'sm' })}
              >
                Selanjutnya
                <ChevronRight className="size-4" />
              </Link>
            ) : (
              <span
                className={cn(
                  buttonVariants({ variant: 'outline', size: 'sm' }),
                  'pointer-events-none opacity-40'
                )}
              >
                Selanjutnya
                <ChevronRight className="size-4" />
              </span>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
