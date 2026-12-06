'use client';

import { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Stethoscope,
  TrendingUp,
  Users,
} from 'lucide-react';

import { PageHeader, SectionCard } from '@/components/ui/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/form';
import { MonthlyBars } from '@/components/dashboard/MonthlyBars';

type DistributionItem = { className: string; count: number };
type CountItem = { complaint?: string; diagnosis?: string; count: number };

function ClassBars({ data }: { data: DistributionItem[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <ul className="space-y-2.5">
      {data.map((item) => (
        <li key={item.className} className="flex items-center gap-3">
          <span className="num w-14 shrink-0 truncate text-xs font-medium text-muted-foreground">
            {item.className}
          </span>
          <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
            <span
              className="block h-full rounded-full bg-primary transition-[width] duration-500"
              style={{ width: `${Math.max((item.count / max) * 100, 3)}%` }}
            />
          </span>
          <span className="num w-6 shrink-0 text-right text-xs font-semibold text-foreground">
            {item.count}
          </span>
        </li>
      ))}
    </ul>
  );
}

function RankedList({
  items,
  labelKey,
  emptyText,
  tone,
}: {
  items: CountItem[];
  labelKey: 'complaint' | 'diagnosis';
  emptyText: string;
  tone: 'warning' | 'info';
}) {
  if (items.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">{emptyText}</p>;
  }

  return (
    <ol className="space-y-2">
      {items.map((item, i) => (
        <li
          key={i}
          className="flex items-center gap-3 rounded-lg border border-border/60 bg-muted/30 px-3 py-2"
        >
          <span className="num grid size-6 shrink-0 place-items-center rounded-md bg-card text-xs font-semibold text-muted-foreground">
            {i + 1}
          </span>
          <span className="min-w-0 flex-1 truncate text-sm text-foreground">
            {(item[labelKey] as string) || '-'}
          </span>
          <Badge variant={tone === 'warning' ? 'warning' : 'info'}>{item.count}x</Badge>
        </li>
      ))}
    </ol>
  );
}

export default function AnalyticsPage() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [kelas, setKelas] = useState('');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uniqueClasses, setUniqueClasses] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ year: String(year) });
      if (kelas) params.set('kelas', kelas);

      const res = await fetch(`/api/analytics?${params}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal memuat analitik');
      setData(json);
      if (json.uniqueClasses) setUniqueClasses(json.uniqueClasses);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Gagal memuat data analitik.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [year, kelas]);

  return (
    <div>
      <PageHeader
        eyebrow="Insight"
        title="Analitik & tren"
        description="Tren kunjungan, sebaran kelas, dan keluhan terbanyak untuk bahan laporan sekolah."
        actions={
          <>
            <Select
              aria-label="Pilih tahun"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="w-auto bg-card"
            >
              {[2024, 2025, 2026, 2027].map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </Select>
            <Select
              aria-label="Filter kelas"
              value={kelas}
              onChange={(e) => setKelas(e.target.value)}
              className="w-auto bg-card"
            >
              <option value="">Semua kelas</option>
              {uniqueClasses.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
          </>
        }
      />

      {error ? (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-xl border border-destructive/25 bg-destructive/[0.06] px-3 py-2.5 text-sm text-destructive"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      {loading ? (
        <div className="surface flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Memuat analitik...
        </div>
      ) : data ? (
        <div className="space-y-4">
          <div className="stagger grid grid-cols-2 gap-3 xl:grid-cols-4">
            <StatCard
              label="Total Kunjungan"
              value={data.totalVisits ?? 0}
              icon={<Activity className="size-4" />}
              tone="primary"
            />
            <StatCard
              label="Tertangani"
              value={data.statusBreakdown?.handled ?? 0}
              icon={<CheckCircle2 className="size-4" />}
              tone="success"
            />
            <StatCard
              label="Dirujuk"
              value={data.statusBreakdown?.referred ?? 0}
              icon={<AlertTriangle className="size-4" />}
              tone="danger"
            />
            <StatCard
              label="Kelas Terdampak"
              value={data.classDistribution?.length ?? 0}
              icon={<Users className="size-4" />}
              tone="info"
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <SectionCard
              title="Tren kunjungan per bulan"
              description={`Tahun ${year}${kelas ? ` · Kelas ${kelas}` : ''}`}
            >
              {data.monthlyTrend?.length > 0 ? (
                <MonthlyBars data={data.monthlyTrend} />
              ) : (
                <p className="py-16 text-center text-sm text-muted-foreground">Tidak ada data</p>
              )}
            </SectionCard>

            <SectionCard
              title="Sebaran per kelas"
              description="10 kelas dengan kunjungan terbanyak"
            >
              {data.classDistribution?.length > 0 ? (
                <ClassBars data={data.classDistribution.slice(0, 10)} />
              ) : (
                <p className="py-16 text-center text-sm text-muted-foreground">Tidak ada data</p>
              )}
            </SectionCard>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <SectionCard
              title="Keluhan terbanyak"
              description="Penyebab kunjungan paling sering"
              actions={<Badge variant="warning"><Stethoscope className="size-3" />Keluhan</Badge>}
            >
              <RankedList
                items={data.topComplaints ?? []}
                labelKey="complaint"
                emptyText="Tidak ada data keluhan"
                tone="warning"
              />
            </SectionCard>

            <SectionCard
              title="Diagnosis terbanyak"
              description="Hasil diagnosis petugas UKS"
              actions={<Badge variant="info"><TrendingUp className="size-3" />Diagnosis</Badge>}
            >
              <RankedList
                items={data.topDiagnoses ?? []}
                labelKey="diagnosis"
                emptyText="Tidak ada data diagnosis"
                tone="info"
              />
            </SectionCard>
          </div>
        </div>
      ) : null}
    </div>
  );
}
