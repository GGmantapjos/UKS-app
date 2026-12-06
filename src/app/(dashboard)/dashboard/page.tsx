import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardPlus,
  Clock,
  FileBarChart2,
  Pill,
  Send,
  Users,
} from 'lucide-react';

import { getUserProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { formatWIB as format } from '@/lib/wib';
import { PageHeader, SectionCard } from '@/components/ui/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button-styles';
import { MonthlyTrendChart } from '@/components/dashboard/MonthlyTrendChart';
import { StatusDonut } from '@/components/dashboard/StatusDonut';

export default async function DashboardPage() {
  const profile = await getUserProfile();

  if (profile.role === 'siswa') redirect('/siswa');
  if (profile.role === 'tamu') redirect('/tamu');

  const supabase = await createClient();

  // Dashboard figures are bounded: exact counts for all-time status totals
  // (cheap head requests) and only the current year's rows for the charts.
  const currentYear = new Date().getFullYear();
  const yearStart = `${currentYear}-01-01T00:00:00+07:00`;
  const nextYearStart = `${currentYear + 1}-01-01T00:00:00+07:00`;

  const [
    { count: totalVisits },
    { count: handledVisits },
    { count: pendingVisits },
    { count: referredVisits },
    { data: yearVisitsData },
    { count: totalStudents },
    { data: medicinesData },
  ] = await Promise.all([
    supabase.from('visits').select('*', { count: 'exact', head: true }),
    supabase.from('visits').select('*', { count: 'exact', head: true }).eq('status', 'handled'),
    supabase.from('visits').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('visits').select('*', { count: 'exact', head: true }).eq('status', 'referred'),
    supabase
      .from('visits')
      .select('visit_date, status, complaint, students ( class )')
      .gte('visit_date', yearStart)
      .lt('visit_date', nextYearStart),
    supabase.from('students').select('*', { count: 'exact', head: true }),
    supabase.from('medicines').select('name, stock, min_threshold, unit'),
  ]);

  const yearVisits = yearVisitsData || [];
  const medicines = medicinesData || [];

  const stats = {
    totalVisits: totalVisits ?? 0,
    handledVisits: handledVisits ?? 0,
    referredVisits: referredVisits ?? 0,
    pendingVisits: pendingVisits ?? 0,
  };

  const monthsData = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ].map((name) => ({ name, handled: 0, referred: 0, pending: 0 }));

  yearVisits.forEach((v) => {
    if (!v.visit_date) return;
    const monthIndex = Number(format(new Date(v.visit_date), 'M')) - 1;
    const status = v.status as 'handled' | 'referred' | 'pending';
    if (monthIndex >= 0 && monthsData[monthIndex]?.[status] !== undefined) {
      monthsData[monthIndex][status] += 1;
    }
  });

  const monthlyTrends = monthsData.map((m) => ({
    month: m.name,
    handled: m.handled,
    referred: m.referred,
    pending: m.pending,
  }));

  const classMap: Record<string, number> = {};
  yearVisits.forEach((v) => {
    const studentClass = (v.students as any)?.class;
    if (studentClass) classMap[studentClass] = (classMap[studentClass] || 0) + 1;
  });
  const topClasses = Object.entries(classMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  const complaintMap: Record<string, number> = {};
  yearVisits.forEach((v) => {
    const comp = v.complaint || 'Tidak diketahui';
    complaintMap[comp] = (complaintMap[comp] || 0) + 1;
  });
  const topComplaints = Object.entries(complaintMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));

  const lowStockItems = medicines
    .filter((m) => m.stock <= m.min_threshold)
    .sort((a, b) => a.stock - b.stock);

  const maxComplaint = topComplaints[0]?.count || 1;
  const handledRate =
    stats.totalVisits > 0 ? (stats.handledVisits / stats.totalVisits) * 100 : 0;

  return (
    <div>
      <PageHeader
        eyebrow="Ringkasan"
        title="Dashboard UKS"
        description={`Kondisi layanan dan stok obat - diperbarui ${format(new Date(), 'dd MMM yyyy, HH:mm')} WIB`}
        actions={
          <>
            <Link href="/reports" className={buttonVariants({ variant: 'outline' })}>
              <FileBarChart2 className="size-4" />
              Laporan
            </Link>
            <Link href="/visits/new" className={buttonVariants()}>
              <ClipboardPlus className="size-4" />
              Catat Kunjungan
            </Link>
          </>
        }
      />

      <div className="stagger grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <StatCard
          label="Total Kunjungan"
          value={stats.totalVisits}
          icon={<Activity className="size-4" />}
          hint="Seluruh kunjungan tercatat"
          tone="primary"
          href="/visits"
        />
        <StatCard
          label="Selesai Ditangani"
          value={stats.handledVisits}
          icon={<CheckCircle2 className="size-4" />}
          hint={`${handledRate.toFixed(1)}% dari total kunjungan`}
          tone="success"
          href="/visits?status=handled"
        />
        <StatCard
          label="Sedang Dirawat"
          value={stats.pendingVisits}
          icon={<Clock className="size-4" />}
          hint="Perlu tindak lanjut"
          tone="warning"
          href="/visits?status=pending"
        />
        <StatCard
          label="Dirujuk"
          value={stats.referredVisits}
          icon={<Send className="size-4" />}
          hint="Dirujuk ke fasilitas kesehatan"
          tone="danger"
          href="/visits?status=referred"
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <SectionCard
          className="lg:col-span-2"
          title="Tren Kunjungan"
          description={`Distribusi status per bulan - ${currentYear}`}
        >
          <MonthlyTrendChart data={monthlyTrends} />
        </SectionCard>

        <SectionCard title="Komposisi Status" description="Proporsi seluruh kunjungan">
          <StatusDonut
            handled={stats.handledVisits}
            pending={stats.pendingVisits}
            referred={stats.referredVisits}
          />
        </SectionCard>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <SectionCard
          className="lg:col-span-2"
          title="Keluhan Terbanyak"
          description={`Lima keluhan paling sering dilaporkan - ${currentYear}`}
          actions={
            <Link
              href="/analytics"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Analitik <ArrowRight className="size-3" />
            </Link>
          }
        >
          {topComplaints.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Belum ada data keluhan.
            </p>
          ) : (
            <ul className="space-y-3.5">
              {topComplaints.map((item, index) => (
                <li key={item.name} className="group">
                  <div className="mb-1.5 flex items-baseline justify-between gap-3">
                    <span className="flex min-w-0 items-center gap-2 text-sm text-foreground">
                      <span className="num w-4 text-xs text-muted-foreground">{index + 1}</span>
                      <span className="truncate">{item.name}</span>
                    </span>
                    <span className="num text-xs font-medium text-muted-foreground">
                      {item.count}x
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary/80 to-primary transition-all duration-500"
                      style={{
                        width: `${Math.max((item.count / maxComplaint) * 100, 4)}%`,
                        animation: `rise 600ms cubic-bezier(0.22,0.61,0.36,1) ${index * 60}ms both`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <div className="space-y-4">
          <SectionCard
            title="Stok Menipis"
            description={
              lowStockItems.length > 0
                ? `${lowStockItems.length} obat perlu segera disuplai`
                : 'Semua stok dalam batas aman'
            }
            tone={lowStockItems.length > 0 ? 'warning' : 'success'}
            actions={
              <Link
                href="/medicines"
                className="text-xs font-medium text-primary hover:underline"
              >
                Kelola
              </Link>
            }
          >
            {lowStockItems.length === 0 ? (
              <div className="flex items-center gap-2 py-2 text-sm text-muted-foreground">
                <CheckCircle2 className="size-4 text-success" />
                Tidak ada peringatan stok.
              </div>
            ) : (
              <ul className="space-y-2.5">
                {lowStockItems.slice(0, 4).map((item) => (
                  <li key={item.name} className="flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-2 text-sm">
                      <AlertTriangle className="size-3.5 shrink-0 text-warning" />
                      <span className="truncate text-foreground">{item.name}</span>
                    </span>
                    <Badge variant={item.stock === 0 ? 'destructive' : 'warning'}>
                      {item.stock} {item.unit}
                    </Badge>
                  </li>
                ))}
                {lowStockItems.length > 4 ? (
                  <li className="pt-1 text-xs text-muted-foreground">
                    +{lowStockItems.length - 4} obat lainnya
                  </li>
                ) : null}
              </ul>
            )}
          </SectionCard>

          <SectionCard title="Data Master" description="Ringkasan basis data">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-border/70 bg-muted/40 p-3">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Users className="size-3.5" />
                  <span className="text-[11px] font-medium uppercase tracking-wide">Siswa</span>
                </div>
                <p className="num mt-1 text-xl font-semibold text-foreground">
                  {totalStudents || 0}
                </p>
              </div>
              <div className="rounded-xl border border-border/70 bg-muted/40 p-3">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Pill className="size-3.5" />
                  <span className="text-[11px] font-medium uppercase tracking-wide">Obat</span>
                </div>
                <p className="num mt-1 text-xl font-semibold text-foreground">
                  {medicines.length}
                </p>
              </div>
            </div>
            <Link
              href="/students"
              className="mt-3 inline-flex w-full items-center justify-between rounded-xl border border-dashed border-border px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
            >
              Lihat semua siswa
              <ArrowRight className="size-3.5" />
            </Link>
          </SectionCard>
        </div>
      </div>

      {topClasses.length > 0 ? (
        <p className="mt-4 text-xs text-muted-foreground">
          Kelas paling sering berkunjung tahun ini:{' '}
          {topClasses.map(([name, count], i) => (
            <span key={name}>
              {i > 0 ? ', ' : ''}
              <span className="font-medium text-foreground">{name}</span> ({count}x)
            </span>
          ))}
        </p>
      ) : null}
    </div>
  );
}
