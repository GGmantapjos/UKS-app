import { notFound } from 'next/navigation';
import { formatInTimeZone } from 'date-fns-tz';
import { id as localeId } from 'date-fns/locale';
import { Activity, CheckCircle2, Clock, Info } from 'lucide-react';

import { createAdminClient } from '@/lib/supabase/admin';
import ConfirmForm from './ConfirmForm';

export default async function ConfirmPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  // Use Admin Client — this page is public and RLS is restricted for security
  const supabase = createAdminClient();

  const { data: confirmation, error } = await supabase
    .from('parent_confirmations')
    .select(
      `
      id, token, parent_name, confirmed_at, message, expires_at,
      visits(
        id, complaint, visit_date, status,
        students(name, class)
      )
    `
    )
    .eq('token', token)
    .single();

  if (error || !confirmation) notFound();

  const isExpired = new Date((confirmation as any).expires_at) < new Date();
  const isConfirmed = !!(confirmation as any).confirmed_at;
  const visit = (confirmation as any).visits;
  const student = visit?.students;

  const rows = [
    { label: 'Siswa', value: student?.name || '-' },
    { label: 'Kelas', value: student?.class || '-' },
    {
      label: 'Tanggal',
      value: visit?.visit_date
        ? formatInTimeZone(
            new Date(visit.visit_date),
            'Asia/Jakarta',
            'dd MMM yyyy, HH:mm',
            { locale: localeId }
          )
        : '-',
      mono: true,
    },
    { label: 'Keluhan', value: visit?.complaint || '-' },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-background px-4 py-10 sm:py-14">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 right-0 size-[420px] rounded-full bg-primary/[0.07] blur-3xl" />
        <div className="absolute -bottom-40 left-0 size-[360px] rounded-full bg-info/[0.06] blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-lg">
        <div className="mb-6 flex items-center justify-center gap-3">
          <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-[oklch(0.68_0.11_198)] to-[oklch(0.5_0.1_225)] text-white shadow-soft">
            <Activity size={18} strokeWidth={2.5} />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-semibold tracking-tight text-foreground">UKS</span>
            <span className="text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
              SMAN CMBBS
            </span>
          </span>
        </div>

        <div className="surface overflow-hidden animate-rise">
          <header className="border-b border-border/70 px-6 py-5">
            <h1 className="text-lg font-semibold tracking-tight text-foreground">
              Konfirmasi Rujukan UKS
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Mohon konfirmasi bahwa Anda telah menerima informasi rujukan putra/putri Anda.
            </p>
          </header>

          <div className="p-6">
            <div className="rounded-xl border border-border/70 bg-muted/40 p-4">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                <Info className="size-4 text-primary" />
                Informasi Kunjungan
              </h2>
              <dl className="space-y-2 text-sm">
                {rows.map((row) => (
                  <div key={row.label} className="flex items-start justify-between gap-4">
                    <dt className="text-muted-foreground">{row.label}</dt>
                    <dd
                      className={`max-w-[62%] text-right font-medium text-foreground ${
                        row.mono ? 'num' : ''
                      }`}
                    >
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-5">
              {isConfirmed ? (
                <div className="rounded-xl border border-success/25 bg-success/[0.06] p-5 text-center">
                  <CheckCircle2 className="mx-auto size-9 text-success" />
                  <h3 className="mt-2 text-base font-semibold text-success">
                    Sudah dikonfirmasi
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Oleh: {(confirmation as any).parent_name || '-'}
                  </p>
                  <p className="num mt-0.5 text-xs text-muted-foreground">
                    {formatInTimeZone(
                      new Date((confirmation as any).confirmed_at),
                      'Asia/Jakarta',
                      'dd MMM yyyy, HH:mm WIB',
                      { locale: localeId }
                    )}
                  </p>
                  {(confirmation as any).message ? (
                    <p className="mt-3 rounded-lg border border-border/60 bg-card p-3 text-sm text-foreground italic">
                      &ldquo;{(confirmation as any).message}&rdquo;
                    </p>
                  ) : null}
                </div>
              ) : isExpired ? (
                <div className="rounded-xl border border-destructive/25 bg-destructive/[0.05] p-5 text-center">
                  <Clock className="mx-auto size-9 text-destructive" />
                  <h3 className="mt-2 text-base font-semibold text-destructive">
                    Tautan sudah kedaluwarsa
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Silakan hubungi petugas UKS untuk mendapatkan tautan baru.
                  </p>
                </div>
              ) : (
                <ConfirmForm token={token} />
              )}
            </div>
          </div>

          <footer className="border-t border-border/70 bg-muted/30 px-6 py-4 text-center">
            <p className="text-xs text-muted-foreground">
              Halaman ini aman dan hanya dapat diakses melalui tautan resmi dari petugas UKS.
            </p>
          </footer>
        </div>
      </div>
    </div>
  );
}
