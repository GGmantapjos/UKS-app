import { redirect } from 'next/navigation';
import { formatWIB as format } from '@/lib/wib';
import { id as localeId } from 'date-fns/locale';
import {
  Activity,
  AlertTriangle,
  CalendarDays,
  ClipboardList,
  Droplet,
  FileText,
  Pill,
  Stethoscope,
  UserRound,
} from 'lucide-react';

import { getUserProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { PageHeader, SectionCard, EmptyState } from '@/components/ui/page-header';
import { Badge } from '@/components/ui/badge';
import LinkStudentForm from './LinkStudentForm';

const statusMeta: Record<
  string,
  { label: string; variant: 'success' | 'warning' | 'destructive' | 'neutral' }
> = {
  handled: { label: 'Selesai', variant: 'success' },
  pending: { label: 'Dirawat', variant: 'warning' },
  referred: { label: 'Dirujuk', variant: 'destructive' },
};

export default async function SiswaPortal() {
  const profile = await getUserProfile();

  // Only allow siswa role
  if (profile.role !== 'siswa') {
    redirect('/dashboard');
  }

  const supabase = await createClient();

  // Find student record linked to this user (only by user_id — no name guessing)
  const { data: studentData } = await supabase
    .from('students')
    .select('*')
    .eq('user_id', profile.id)
    .single();

  // Fetch visit history for this student if found
  let visits: any[] = [];
  let visitMeds: any[] = [];

  if (studentData) {
    const { data: v } = await supabase
      .from('visits')
      .select(
        `
        id, visit_date, complaint, diagnosis, action_taken, status,
        handled_by ( full_name )
      `
      )
      .eq('student_id', studentData.id)
      .order('visit_date', { ascending: false });
    visits = v || [];

    const { data: vm } = await supabase
      .from('visit_medicines')
      .select(
        `
        id, quantity_used,
        visits!inner(visit_date, student_id),
        medicines(name)
      `
      )
      .eq('visits.student_id', studentData.id);
    visitMeds = vm || [];
  }

  const firstName = (profile.full_name || 'Siswa').trim().split(/\s+/)[0];
  const initials = (studentData?.name || profile.full_name || 'S')
    .trim()
    .charAt(0)
    .toUpperCase();
  const lastVisit = visits[0];

  return (
    <div>
      <PageHeader
        eyebrow="Portal Siswa"
        title={`Halo, ${firstName}`}
        description="Ringkasan kesehatan dan riwayat layanan UKS Anda."
      />

      {!studentData ? (
        <LinkStudentForm />
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="space-y-4">
            <SectionCard flush>
              <div className="flex items-center gap-4 p-5">
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary/10 text-lg font-semibold text-primary">
                  {initials}
                </span>
                <div className="min-w-0">
                  <h2 className="truncate text-base font-semibold text-foreground">
                    {studentData.name}
                  </h2>
                  <p className="num mt-0.5 text-xs text-muted-foreground">
                    {studentData.nisn} &middot; Kelas {studentData.class}
                  </p>
                </div>
              </div>
              <dl className="grid grid-cols-2 divide-x divide-border/70 border-t border-border/70">
                <div className="flex items-center gap-2.5 p-4">
                  <Droplet className="size-4 text-destructive" />
                  <div>
                    <dt className="text-[10px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                      Gol. Darah
                    </dt>
                    <dd className="text-sm font-medium text-foreground">
                      {studentData.blood_type || '-'}
                    </dd>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 p-4">
                  <UserRound className="size-4 text-info" />
                  <div>
                    <dt className="text-[10px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                      Gender
                    </dt>
                    <dd className="text-sm font-medium text-foreground">
                      {studentData.gender === 'L'
                        ? 'Laki-laki'
                        : studentData.gender === 'P'
                          ? 'Perempuan'
                          : '-'}
                    </dd>
                  </div>
                </div>
              </dl>
            </SectionCard>

            <SectionCard title="Info medis" description="Catatan penting dari petugas UKS">
              <div className="space-y-4">
                <div>
                  <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                    <AlertTriangle className="size-3.5" />
                    Alergi
                  </p>
                  {studentData.allergies ? (
                    <div className="rounded-lg border border-destructive/20 bg-destructive/[0.05] px-3 py-2 text-sm text-destructive">
                      {studentData.allergies}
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
                    {studentData.medical_history || (
                      <span className="text-muted-foreground">Belum ada catatan.</span>
                    )}
                  </p>
                </div>
              </div>
            </SectionCard>

            <SectionCard
              title="Riwayat obat"
              description={`${visitMeds.length} catatan pemakaian`}
              bodyClassName="p-0"
            >
              {visitMeds.length === 0 ? (
                <EmptyState
                  icon={<Pill className="size-5" />}
                  title="Belum ada riwayat obat"
                  description="Obat yang diberikan petugas UKS akan tercatat di sini."
                />
              ) : (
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
              )}
            </SectionCard>
          </div>

          <div className="lg:col-span-2">
            <SectionCard
              title="Riwayat kunjungan"
              description={`${visits.length} kunjungan tercatat${
                lastVisit
                  ? ` · terakhir ${format(new Date(lastVisit.visit_date), 'dd MMM yyyy', {
                      locale: localeId,
                    })}`
                  : ''
              }`}
            >
              {visits.length === 0 ? (
                <EmptyState
                  icon={<FileText className="size-5" />}
                  title="Belum ada kunjungan"
                  description="Anda belum memiliki riwayat kunjungan ke UKS."
                />
              ) : (
                <ol className="relative space-y-3 before:absolute before:top-2 before:bottom-2 before:left-[6px] before:w-px before:bg-border">
                  {visits.map((visit: any) => {
                    const meta = statusMeta[visit.status] ?? {
                      label: visit.status || '-',
                      variant: 'neutral' as const,
                    };
                    return (
                      <li key={visit.id} className="relative pl-6">
                        <span className="absolute top-[7px] left-0 size-3.5 rounded-full border-2 border-card bg-primary ring-1 ring-primary/30" />
                        <div className="rounded-xl border border-border/70 bg-muted/30 p-4 transition-colors hover:border-primary/30 hover:bg-card">
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="num inline-flex items-center gap-1.5 text-xs font-medium text-primary">
                              <CalendarDays className="size-3.5" />
                              {format(new Date(visit.visit_date), 'dd MMM yyyy, HH:mm', {
                                locale: localeId,
                              })}
                            </span>
                            <Badge variant={meta.variant}>{meta.label}</Badge>
                          </div>
                          <h4 className="text-sm font-semibold text-foreground">
                            {visit.complaint}
                          </h4>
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
                            <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                              <Activity className="size-3" />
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
      )}

      {!studentData ? (
        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <ClipboardList className="size-3.5" />
          Hubungkan data siswa untuk melihat riwayat kunjungan dan obat.
        </p>
      ) : null}
    </div>
  );
}
