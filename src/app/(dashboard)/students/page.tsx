import Link from 'next/link';
import { Plus, RotateCcw, Upload, Users } from 'lucide-react';

import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth';
import { PageHeader } from '@/components/ui/page-header';
import { buttonVariants } from '@/components/ui/button-styles';
import { DataTable, type Row } from '@/components/data-table';
import { FilterSelect } from '@/components/FilterSelect';

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kelas?: string; gender?: string }>;
}) {
  await requireRole('admin', 'guru');

  const params = await searchParams;
  const query = params.q;
  const kelas = params.kelas;
  const gender = params.gender;

  const supabase = await createClient();

  const { data: allStudents } = await supabase.from('students').select('class').order('class');
  const uniqueClasses = [
    ...new Set((allStudents || []).map((s) => s.class).filter(Boolean)),
  ].sort() as string[];

  let dbQuery = supabase.from('students').select('*').order('name');

  if (query) {
    dbQuery = dbQuery.or(`name.ilike.%${query}%,nisn.ilike.%${query}%`);
  }
  if (kelas) {
    dbQuery = dbQuery.eq('class', kelas);
  }
  if (gender) {
    dbQuery = dbQuery.eq('gender', gender);
  }

  const { data: students } = await dbQuery;
  const hasFilter = Boolean(kelas || gender || query);

  const rows: Row[] = (students || []).map((student: any) => ({
    id: student.id,
    nisn: { value: student.nisn, mono: true },
    name: { value: student.name, href: `/students/${student.id}`, strong: true },
    class: student.class ? { value: student.class, badge: 'neutral' } : null,
    gender:
      student.gender === 'L'
        ? 'Laki-laki'
        : student.gender === 'P'
          ? 'Perempuan'
          : student.gender || null,
    actions: {
      actions: [
        { href: `/students/${student.id}`, label: 'Detail', icon: 'eye' },
        { href: `/students/${student.id}/edit`, label: 'Ubah', icon: 'pencil' },
      ],
    },
  }));

  return (
    <div>
      <PageHeader
        eyebrow="Data Master"
        title="Data Siswa"
        description="Kelola identitas siswa, riwayat kesehatan, dan informasi kontak darurat."
        actions={
          <>
            <Link href="/students/import" className={buttonVariants({ variant: 'outline' })}>
              <Upload className="size-4" />
              Impor Excel
            </Link>
            <Link href="/students/new" className={buttonVariants()}>
              <Plus className="size-4" />
              Tambah Siswa
            </Link>
          </>
        }
      />

      <DataTable
        rows={rows}
        mobilePrimary="name"
        searchPlaceholder="Cari nama atau NISN..."
        emptyTitle={hasFilter ? 'Tidak ada siswa yang sesuai filter' : 'Belum ada data siswa'}
        emptyDescription={
          hasFilter
            ? 'Coba ubah atau reset filter di atas.'
            : 'Tambahkan siswa satu per satu untuk mulai mencatat layanan UKS.'
        }
        emptyAction={hasFilter ? undefined : { href: '/students/new', label: 'Tambah siswa' }}
        columns={[
          { key: 'nisn', header: 'NISN', width: '140px' },
          { key: 'name', header: 'Nama Siswa' },
          { key: 'class', header: 'Kelas', width: '110px' },
          { key: 'gender', header: 'Jenis Kelamin', hideBelow: 'sm' },
          { key: 'actions', header: 'Aksi', align: 'right', sortable: false, width: '170px' },
        ]}
        toolbar={
          <>
            <FilterSelect
              label="Kelas"
              paramKey="kelas"
              options={uniqueClasses.map((k) => ({ value: k, label: `Kelas ${k}` }))}
              placeholder="Semua Kelas"
            />
            <FilterSelect
              label="Jenis Kelamin"
              paramKey="gender"
              options={[
                { value: 'L', label: 'Laki-laki' },
                { value: 'P', label: 'Perempuan' },
              ]}
              placeholder="Semua"
            />
            {hasFilter ? (
              <Link
                href="/students"
                className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-[10px] px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <RotateCcw className="size-3.5" />
                Reset
              </Link>
            ) : (
              <span className="mt-4 inline-flex h-10 items-center gap-1.5 px-1 text-xs text-muted-foreground">
                <Users className="size-3.5" />
                {rows.length} siswa
              </span>
            )}
          </>
        }
      />
    </div>
  );
}
