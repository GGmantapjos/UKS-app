import Link from 'next/link';
import { notFound } from 'next/navigation';
import { id as localeId } from 'date-fns/locale';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Droplet,
  FileText,
  Pencil,
  Phone,
  Pill,
  Stethoscope,
  UserRound,
} from 'lucide-react';

import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth';
import { formatWIB as format } from '@/lib/wib';
import { PageHeader, SectionCard, EmptyState } from '@/components/ui/page-header';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button-styles';
import PrintButton from './PrintButton';

const statusMeta: Record<
  string,
  { label: string; variant: 'success' | 'warning' | 'destructive' | 'neutral' }
> = {
  handled: { label: 'Selesai', variant: 'success' },
  pending: { label: 'Dirawat', variant: 'warning' },
  referred: { label: 'Dirujuk', variant: 'destructive' },
};

export default async function StudentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole('admin', 'guru');
  const supabase = await createClient();

  // Await params for Next.js 15+ compatibility
  const resolvedParams = await params;
  const studentId = resolvedParams.id;

  const { data: student, error } = await supabase
    .from('students')
    .select(
      `
      *,
      visits (
        id,
        visit_date,
        complaint,
        diagnosis,
        action_taken,
        status,
        handled_by ( full_name )
      )
    `
    )
    .eq('id', studentId)
    .single();

  // Fetch medicines history for this student
  const { data: visitMeds } = await supabase
    .from('visit_medicines')
    .select(
      `
      id,
      quantity_used,
      visits!inner(visit_date, student_id),
      medicines(name)
    `
    )
    .eq('visits.student_id', studentId)
    .order('visits(visit_date)', { ascending: false });

  if (error || !student) {
    notFound();
  }

  // Sort visits by date descending
  const sortedVisits = (student.visits || []).sort(
    (a: any, b: any) => new Date(b.visit_date).getTime() - new Date(a.visit_date).getTime()
  );

  const initials = (student.name || 'S').trim().charAt(0).toUpperCase();
  const lastVisit = sortedVisits[0];

  const detailRows = [
    {
      label: 'Tanggal lahir',
      value: student.date_of_birth
        ? format(new Date(student.date_of_birth), 'dd MMMM yyyy', { locale: localeId })
        : '-',
      mono: true,
    },
    {
      label: 'Golongan darah',
      value: student.blood_type || '-',
      icon: <Droplet className="size-3.5 text-destructive" />,
    },
    {
      label: 'Jenis kelamin',
      value:
        student.gender === 'L' ? 'Laki-laki' : student.gender === 'P' ? 'Perempuan' : '-',
      icon: <UserRound className="size-3.5" />,
    },
    {
      label: 'No. HP orang tua',
      value: student.parent_phone || '-',
      icon: <Phone className="size-3.5" />,
      mono: true,
    },
    {
      label: 'Kontak darurat',
      value: student.emergency_contact || '-',
      icon: <Phone className="size-3.5" />,
      mono: true,
    },
  ];

  return (
    <div className="print:bg-white">
      <div className="print:hidden">
        <PageHeader
          eyebrow="Kartu Kesehatan"
          title="Kartu kesehatan digital"
          description={`${student.name} · Kelas ${student.class} · ${sortedVisits.length} kunjungan tercatat.`}
          actions={
            <>
              <Link href="/students" className={buttonVariants({ variant: 'ghost' })}>
                <ArrowLeft className="size-4" />
                Kembali
              </Link>
              <Link
                href={`/students/${studentId}/edit`}
                className={buttonVariants({ variant: 'outline' })}
              >
                <Pencil className="size-4" />
                Ubah profil
              </Link>
              <PrintButton />
            </>
          }
        />
      </div>

      <div className="mb-8 hidden border-b-2 border-slate-800 pb-4 text-center print:block">
        <h1 className="text-3xl font-bold text-slate-900">KARTU KESEHATAN DIGITAL</h1>
        <h2 className="text-xl font-semibold text-slate-700">UNIT KESEHATAN SEKOLAH</h2>
      </div>

      <div className="grid gap-4 lg:grid-cols-3 print:grid-cols-1 print:gap-8">
        <div className="space-y-4">
          <SectionCard flush className="print:break-inside-avoid">
            <div className="flex items-center gap-4 p-5">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary/10 text-lg font-semibold text-primary">
                {initials}
              </span>
              <div className="min-w-0">
                <h2 className="truncate text-base font-semibold text-foreground">{student.name}</h2>
                <p className="num mt-0.5 text-xs text-muted-foreground">
                  {student.nisn} · Kelas {student.class}
                </p>
              </div>
            </div>
            <dl className="divide-y divide-border/60 border-t border-border/70">
              {detailRows.map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-4 px-5 py-2.5">
                  <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    {row.icon}
                    {row.label}
                  </dt>
                  <dd className={`text-right text-sm font-medium text-foreground ${row.mono ? 'num' : ''}`}>
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </SectionCard>

          <SectionCard
            title="Info medis"
            description="Catatan penting dari petugas UKS"
            className="print:break-inside-avoid"
          >
            <div className="space-y-4">
              <div>
                <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                  <AlertTriangle className="size-3.5" />
                  Alergi
                </p>
                {student.allergies ? (
                  <div className="rounded-lg border border-destructive/20 bg-destructive/[0.05] px-3 py-2 text-sm text-destructive">
                    {student.allergies}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Tidak ada catatan alergi.</p>
                )}
              </div>
              <div>
                <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                  <Stethoscope className="size-3.5" />
                  Riwayat penyakit
                </p>
                <p className="text-sm text-foreground">
                  {student.medical_history || (
                    <span className="text-muted-foreground">Belum ada catatan.</span>
                  )}
                </p>
              </div>
              {student.notes ? (
                <div>
                  <p className="mb-1.5 text-[10px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                    Catatan tambahan
                  </p>
                  <p className="text-sm text-foreground italic">{student.notes}</p>
                </div>
              ) : null}
            </div>
          </SectionCard>

          <SectionCard
            title="Riwayat obat"
            description={`${visitMeds?.length || 0} catatan pemakaian`}
            bodyClassName="p-0"
            className="print:break-inside-avoid"
          >
            {visitMeds && visitMeds.length > 0 ? (
              <ul className="divide-y divide-border/60">
                {visitMeds.map((vm: any) => (
                  <li key={vm.id} className="flex items-center gap-3 px-5 py-3">
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-success/10 text-success">
                      <Pill className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">
                        {vm.medicines?.name}
                      </p>
                      <p className="num text-xs text-muted-foreground">
                        {format(new Date(vm.visits?.visit_date), 'dd MMM yyyy', {
                          locale: localeId,
                        })}
                      </p>
                    </div>
                    <Badge variant="success">{vm.quantity_used}x</Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={<Pill className="size-5" />}
                title="Belum ada riwayat obat"
                description="Obat yang diberikan petugas UKS akan tercatat di sini."
              />
            )}
          </SectionCard>
        </div>

        <div className="lg:col-span-2">
          <SectionCard
            title="Riwayat kunjungan UKS"
            description={`${sortedVisits.length} kunjungan${
              lastVisit
                ? ` · terakhir ${format(new Date(lastVisit.visit_date), 'dd MMM yyyy', {
                    locale: localeId,
                  })}`
                : ''
            }`}
            actions={
              lastVisit ? (
                <Badge variant="primarySoft">
                  <CheckCircle2 className="size-3" />
                  {sortedVisits.filter((v: any) => v.status === 'handled').length} selesai
                </Badge>
              ) : undefined
            }
            className="print:break-before-page"
          >
            {sortedVisits.length === 0 ? (
              <EmptyState
                icon={<FileText className="size-5" />}
                title="Belum ada kunjungan"
                description="Siswa ini belum memiliki riwayat kunjungan ke UKS."
              />
            ) : (
              <ol className="relative space-y-3 before:absolute before:top-2 before:bottom-2 before:left-[6px] before:w-px before:bg-border">
                {sortedVisits.map((visit: any) => {
                  const meta = statusMeta[visit.status] ?? {
                    label: visit.status || '-',
                    variant: 'neutral' as const,
                  };
                  return (
                    <li key={visit.id} className="relative pl-6">
                      <span className="absolute top-[7px] left-0 size-3.5 rounded-full border-2 border-card bg-primary ring-1 ring-primary/30" />
                      <div className="rounded-xl border border-border/70 bg-muted/30 p-4 transition-colors hover:border-primary/30 hover:bg-card">
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                          <span className="num text-xs font-medium text-primary">
                            {format(new Date(visit.visit_date), 'dd MMM yyyy, HH:mm', {
                              locale: localeId,
                            })}
                          </span>
                          <Badge variant={meta.variant}>{meta.label}</Badge>
                        </div>
                        <h4 className="text-sm font-semibold text-foreground">{visit.complaint}</h4>
                        {visit.diagnosis ? (
                          <p className="mt-1 text-sm text-muted-foreground">
                            <span className="font-medium text-foreground">Diagnosis:</span>{' '}
                            {visit.diagnosis}
                          </p>
                        ) : null}
                        {visit.action_taken ? (
                          <p className="mt-0.5 text-sm text-muted-foreground">
                            <span className="font-medium text-foreground">Tindakan:</span>{' '}
                            {visit.action_taken}
                          </p>
                        ) : null}
                        {visit.handled_by?.full_name ? (
                          <p className="mt-2 text-xs text-muted-foreground">
                            Ditangani oleh {visit.handled_by.full_name}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
