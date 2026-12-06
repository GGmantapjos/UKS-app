import Link from 'next/link';
import { notFound } from 'next/navigation';
import { id as localeId } from 'date-fns/locale';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Phone,
  Pill,
  Stethoscope,
  UserRound,
} from 'lucide-react';

import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth';
import { formatWIB as format } from '@/lib/wib';
import { PageHeader, SectionCard } from '@/components/ui/page-header';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button-styles';
import ReferralActions from './ReferralActions';

const visitStatus: Record<
  string,
  { label: string; variant: 'success' | 'warning' | 'destructive' | 'neutral' }
> = {
  handled: { label: 'Selesai', variant: 'success' },
  pending: { label: 'Dirawat', variant: 'warning' },
  referred: { label: 'Dirujuk', variant: 'destructive' },
};

const referralStatus: Record<
  string,
  { label: string; variant: 'warning' | 'info' | 'success' | 'neutral' | 'primarySoft' }
> = {
  waiting_pickup: { label: 'Menunggu Dijemput', variant: 'warning' },
  picked_up: { label: 'Sudah Dijemput', variant: 'info' },
  at_hospital: { label: 'Di RS/Puskesmas', variant: 'primarySoft' },
  result_received: { label: 'Hasil Diterima', variant: 'success' },
  closed: { label: 'Selesai', variant: 'neutral' },
};

export default async function VisitDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole('admin', 'guru');
  const { id } = await params;
  const supabase = await createClient();

  const { data: visit, error } = await supabase
    .from('visits')
    .select(
      `
      *,
      students(id, name, class, nisn, parent_phone, emergency_contact),
      handled_by_profile:handled_by(full_name),
      visit_medicines(id, quantity_used, medicines(name)),
      referral_followups(id, status, hospital_name, hospital_diagnosis, follow_up_notes, updated_by, created_at),
      parent_confirmations(id, token, parent_name, confirmed_at, message, expires_at)
    `
    )
    .eq('id', id)
    .single();

  if (error || !visit) notFound();

  const isReferred = visit.status === 'referred';
  const followups = (visit.referral_followups || []).sort(
    (a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );
  const confirmation = visit.parent_confirmations?.[0] || visit.parent_confirmations;
  const latestStatus = followups.length > 0 ? followups[followups.length - 1].status : 'waiting_pickup';
  const latestMeta = referralStatus[latestStatus] ?? {
    label: latestStatus,
    variant: 'neutral' as const,
  };
  const visitMeta = visitStatus[visit.status] ?? {
    label: visit.status,
    variant: 'neutral' as const,
  };
  const student = visit.students as any;
  const handledBy = (visit.handled_by_profile as any)?.full_name;
  const studentInitial = (student?.name || 'S').trim().charAt(0).toUpperCase();

  const infoRows = [
    { label: 'Keluhan', value: visit.complaint, icon: <Stethoscope className="size-3.5" /> },
    { label: 'Diagnosis', value: visit.diagnosis, icon: <FileText className="size-3.5" /> },
    { label: 'Tindakan', value: visit.action_taken, icon: <CheckCircle2 className="size-3.5" /> },
    {
      label: 'Suhu tubuh',
      value: visit.temperature ? `${visit.temperature}°C` : null,
      icon: <Clock className="size-3.5" />,
    },
    { label: 'Ditangani oleh', value: handledBy, icon: <UserRound className="size-3.5" /> },
  ].filter((row) => row.value);

  return (
    <div>
      <PageHeader
        eyebrow="Layanan"
        title="Detail kunjungan"
        description={`${format(new Date(visit.visit_date), 'EEEE, dd MMMM yyyy · HH:mm', {
          locale: localeId,
        })} WIB${student?.name ? ` · ${student.name}` : ''}`}
        actions={
          <>
            <Link href="/visits" className={buttonVariants({ variant: 'ghost' })}>
              <ArrowLeft className="size-4" />
              Kembali
            </Link>
            <Link href={`/visits/${id}/edit`} className={buttonVariants()}>
              Ubah kunjungan
            </Link>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <SectionCard
            title="Informasi kunjungan"
            description={`Dicatat ${format(new Date(visit.visit_date), 'dd MMM yyyy, HH:mm', {
              locale: localeId,
            })} WIB`}
            actions={<Badge variant={visitMeta.variant}>{visitMeta.label}</Badge>}
          >
            <dl className="grid gap-4 sm:grid-cols-2">
              {infoRows.map((row) => (
                <div key={row.label} className={row.label === 'Keluhan' ? 'sm:col-span-2' : ''}>
                  <dt className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                    {row.icon}
                    {row.label}
                  </dt>
                  <dd className="text-sm text-foreground">{row.value}</dd>
                </div>
              ))}
            </dl>

            {visit.visit_medicines?.length > 0 ? (
              <div className="mt-4 border-t border-border/70 pt-4">
                <p className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                  <Pill className="size-3.5" />
                  Obat diberikan
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {visit.visit_medicines.map((vm: any) => (
                    <Badge key={vm.id} variant="success">
                      {vm.medicines?.name} ×{vm.quantity_used}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : null}
          </SectionCard>

          {isReferred ? (
            <SectionCard
              title="Timeline rujukan"
              description="Perkembangan penanganan di fasilitas kesehatan"
              actions={
                <Badge variant={latestMeta.variant}>
                  <AlertTriangle className="size-3" />
                  {latestMeta.label}
                </Badge>
              }
            >
              <ol className="relative space-y-4 before:absolute before:top-2 before:bottom-2 before:left-[6px] before:w-px before:bg-border">
                <li className="relative pl-6">
                  <span className="absolute top-[6px] left-0 size-3.5 rounded-full border-2 border-card bg-destructive ring-1 ring-destructive/30" />
                  <p className="num text-xs font-medium text-destructive">
                    {format(new Date(visit.visit_date), 'dd MMM yyyy, HH:mm', { locale: localeId })}
                  </p>
                  <p className="mt-0.5 text-sm text-foreground">
                    Siswa dirujuk ke fasilitas kesehatan
                  </p>
                </li>

                {followups.map((fu: any) => {
                  const meta = referralStatus[fu.status] ?? {
                    label: fu.status,
                    variant: 'neutral' as const,
                  };
                  return (
                    <li key={fu.id} className="relative pl-6">
                      <span className="absolute top-[6px] left-0 size-3.5 rounded-full border-2 border-card bg-primary ring-1 ring-primary/30" />
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="num text-xs font-medium text-primary">
                          {format(new Date(fu.created_at), 'dd MMM yyyy, HH:mm', {
                            locale: localeId,
                          })}
                        </p>
                        <Badge variant={meta.variant}>{meta.label}</Badge>
                      </div>
                      {fu.hospital_name ? (
                        <p className="mt-1 text-sm text-foreground">
                          <span className="text-muted-foreground">RS/Klinik:</span>{' '}
                          {fu.hospital_name}
                        </p>
                      ) : null}
                      {fu.hospital_diagnosis ? (
                        <p className="text-sm text-foreground">
                          <span className="text-muted-foreground">Diagnosis RS:</span>{' '}
                          {fu.hospital_diagnosis}
                        </p>
                      ) : null}
                      {fu.follow_up_notes ? (
                        <p className="mt-0.5 text-sm text-muted-foreground italic">
                          {fu.follow_up_notes}
                        </p>
                      ) : null}
                    </li>
                  );
                })}
              </ol>

              {latestStatus !== 'closed' ? (
                <div className="mt-5">
                  <ReferralActions visitId={id} currentStatus={latestStatus} />
                </div>
              ) : null}
            </SectionCard>
          ) : null}
        </div>

        <div className="space-y-4">
          <SectionCard title="Siswa" description="Identitas dan kontak darurat">
            <div className="flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-base font-semibold text-primary">
                {studentInitial}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {student?.name || '-'}
                </p>
                <p className="num mt-0.5 text-xs text-muted-foreground">
                  {student?.nisn || '-'} · Kelas {student?.class || '-'}
                </p>
              </div>
            </div>

            {student?.parent_phone || student?.emergency_contact ? (
              <div className="mt-4 rounded-lg border border-border/70 bg-muted/40 p-3">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                  <Phone className="size-3.5" />
                  Kontak orang tua
                </p>
                <p className="num mt-1 text-sm text-foreground">
                  {student?.parent_phone || student?.emergency_contact}
                </p>
                {student?.parent_phone && student?.emergency_contact ? (
                  <p className="num mt-0.5 text-xs text-muted-foreground">
                    Alternatif: {student.emergency_contact}
                  </p>
                ) : null}
              </div>
            ) : null}

            <Link
              href={`/students/${student?.id}`}
              className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              Lihat kartu kesehatan
              <ExternalLink className="size-3.5" />
            </Link>
          </SectionCard>

          {isReferred ? (
            <SectionCard title="Konfirmasi orang tua" description="Status penerimaan informasi rujukan">
              {confirmation && (confirmation as any).confirmed_at ? (
                <div className="rounded-xl border border-success/25 bg-success/[0.06] p-4">
                  <p className="flex items-center gap-2 text-sm font-medium text-success">
                    <CheckCircle2 className="size-4" />
                    Sudah dikonfirmasi
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Oleh: {(confirmation as any).parent_name || '-'}
                  </p>
                  <p className="num mt-0.5 text-xs text-muted-foreground">
                    {format(new Date((confirmation as any).confirmed_at), 'dd MMM yyyy, HH:mm', {
                      locale: localeId,
                    })}
                  </p>
                  {(confirmation as any).message ? (
                    <p className="mt-2 rounded-lg border border-border/60 bg-card p-2.5 text-sm text-foreground italic">
                      &ldquo;{(confirmation as any).message}&rdquo;
                    </p>
                  ) : null}
                </div>
              ) : confirmation ? (
                <div className="rounded-xl border border-warning/25 bg-warning/[0.06] p-4">
                  <p className="flex items-center gap-2 text-sm font-medium text-warning-foreground dark:text-warning">
                    <Clock className="size-4" />
                    Menunggu konfirmasi
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Tautan konfirmasi berlaku sampai{' '}
                    {format(new Date((confirmation as any).expires_at), 'dd MMM yyyy HH:mm', {
                      locale: localeId,
                    })}
                    .
                  </p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic">
                  Belum ada tautan konfirmasi yang dibuat.
                </p>
              )}
            </SectionCard>
          ) : null}
        </div>
      </div>
    </div>
  );
}
