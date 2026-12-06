import { Activity, Clock, Eye, Lock, Users } from 'lucide-react';
import { id as localeId } from 'date-fns/locale';

import { getUserProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { redirect } from 'next/navigation';
import {
  formatWIB as format,
  startOfDayWIB as startOfDay,
  endOfDayWIB as endOfDay,
} from '@/lib/wib';
import { PageHeader, SectionCard } from '@/components/ui/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { Badge } from '@/components/ui/badge';
import { DataTable, type Row } from '@/components/data-table';

const statusMeta: Record<string, { label: string; variant: 'success' | 'warning' | 'danger' }> = {
  handled: { label: 'Selesai', variant: 'success' },
  pending: { label: 'Dirawat', variant: 'warning' },
  referred: { label: 'Dirujuk', variant: 'danger' },
};

export default async function TamuPage() {
  const profile = await getUserProfile();

  // Only allow tamu role
  if (profile.role !== 'tamu') {
    redirect('/dashboard');
  }

  const supabase = await createClient();
  const todayStart = startOfDay(new Date()).toISOString();
  const todayEnd = endOfDay(new Date()).toISOString();

  // Fetch today's visits only (RLS allows tamu to read today's visits)
  const { data: todayVisits } = await supabase
    .from('visits')
    .select(
      `
      id, visit_date, complaint, status,
      students ( name, class )
    `
    )
    .gte('visit_date', todayStart)
    .lte('visit_date', todayEnd)
    .order('visit_date', { ascending: false });

  // Use admin client for student count — tamu no longer has RLS access to students
  const adminClient = createAdminClient();
  const { count: totalStudents } = await adminClient
    .from('students')
    .select('*', { count: 'exact', head: true });

  const todayCount = todayVisits?.length || 0;
  const pendingToday = todayVisits?.filter((v) => v.status === 'pending').length || 0;
  const handledToday = todayVisits?.filter((v) => v.status === 'handled').length || 0;

  const rows: Row[] = (todayVisits || []).map((visit: any) => {
    const student = visit.students as any;
    const meta = statusMeta[visit.status] ?? {
      label: visit.status || '-',
      variant: 'neutral' as const,
    };
    return {
      id: visit.id,
      time: {
        value: format(new Date(visit.visit_date), 'HH:mm', { locale: localeId }),
        sub: 'WIB',
        mono: true,
      },
      student: {
        value: student?.name || 'Tidak diketahui',
        sub: student?.class ? `Kelas ${student.class}` : undefined,
        strong: true,
      },
      complaint: visit.complaint || null,
      status: { value: meta.label, badge: meta.variant },
    };
  });

  return (
    <div>
      <PageHeader
        eyebrow="Mode Tamu"
        title="Pantauan hari ini"
        description={`Data kunjungan UKS untuk ${format(new Date(), 'EEEE, dd MMMM yyyy', {
          locale: localeId,
        })}. Mode baca saja.`}
        actions={
          <Badge variant="warning" className="h-7 px-3">
            <Eye className="size-3.5" />
            Hanya hari ini
          </Badge>
        }
      />

      <div className="stagger grid gap-3 sm:grid-cols-3">
        <StatCard
          label="Kunjungan Hari Ini"
          value={todayCount}
          icon={<Activity className="size-4" />}
          hint="Total kunjungan yang tercatat"
          tone="primary"
        />
        <StatCard
          label="Sedang Dirawat"
          value={pendingToday}
          icon={<Clock className="size-4" />}
          hint="Menunggu tindak lanjut petugas"
          tone="warning"
        />
        <StatCard
          label="Total Siswa"
          value={totalStudents || 0}
          icon={<Users className="size-4" />}
          hint={`${handledToday} kunjungan selesai hari ini`}
          tone="neutral"
        />
      </div>

      <div className="mt-4">
        <SectionCard
          title="Log kunjungan hari ini"
          description="Diperbarui secara otomatis dari data UKS"
          bodyClassName="p-0"
          flush
        >
          <DataTable
            rows={rows}
            plain
            mobilePrimary="student"
            searchPlaceholder="Cari siswa atau keluhan..."
            pageSize={10}
            emptyTitle="Belum ada kunjungan hari ini"
            emptyDescription="Kunjungan yang dicatat petugas UKS hari ini akan muncul di sini."
            pageSizeOptions={[10]}
            columns={[
              { key: 'time', header: 'Waktu', width: '90px' },
              { key: 'student', header: 'Siswa' },
              { key: 'complaint', header: 'Keluhan Utama' },
              { key: 'status', header: 'Status', width: '110px' },
            ]}
          />
        </SectionCard>
      </div>

      <div className="mt-4 flex items-start gap-3 rounded-[var(--radius)] border border-warning/25 bg-warning/[0.06] p-4">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-warning/20 text-warning-foreground dark:text-warning">
          <Lock className="size-4" />
        </span>
        <p className="text-sm text-muted-foreground">
          Mode tamu hanya dapat melihat data hari ini. Untuk akses lengkap, silakan masuk
          dengan akun petugas UKS.
        </p>
      </div>
    </div>
  );
}
