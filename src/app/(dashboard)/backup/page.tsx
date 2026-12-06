'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CloudUpload,
  Database,
  Loader2,
  ShieldCheck,
  TabletSmartphone,
  Users,
} from 'lucide-react';

import { PageHeader, SectionCard } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';

export default function BackupPage() {
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [result, setResult] = useState<{
    success?: boolean;
    message?: string;
    summary?: any;
  } | null>(null);

  const handleBackup = async () => {
    setIsBackingUp(true);
    setResult(null);

    try {
      const response = await fetch('/api/backup', {
        method: 'POST',
      });

      const data = await response.json();

      if (response.ok) {
        setResult({
          success: true,
          message: 'Backup berhasil dikirim ke Google Sheets.',
          summary: data.summary,
        });
      } else {
        setResult({ success: false, message: data.error || 'Terjadi kesalahan saat backup.' });
      }
    } catch (error: any) {
      setResult({ success: false, message: error.message || 'Gagal terhubung ke server.' });
    } finally {
      setIsBackingUp(false);
    }
  };

  const summary = result?.success ? result.summary : null;
  const summaryItems = summary
    ? [
        { label: 'Log kunjungan', value: summary.visits || 0, icon: <TabletSmartphone className="size-4" /> },
        { label: 'Data siswa', value: summary.students || 0, icon: <Users className="size-4" /> },
        { label: 'Inventaris obat', value: summary.medicines || 0, icon: <Database className="size-4" /> },
      ]
    : [];

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Pengaturan"
        title="Backup data"
        description="Sinkronkan data UKS ke Google Spreadsheet sebagai cadangan luar sistem."
      />

      <SectionCard className="text-center">
        <div className="flex flex-col items-center px-2 py-4 sm:px-6">
          <span className="grid size-16 place-items-center rounded-2xl bg-primary/10 text-primary">
            <CloudUpload className="size-7" />
          </span>

          <h3 className="mt-4 text-lg font-semibold text-foreground">
            Backup manual ke Google Sheets
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">
            Sistem mengumpulkan seluruh data kunjungan, siswa, dan obat saat ini, lalu
            mengirimkannya ke spreadsheet yang telah dikonfigurasi.
          </p>

          {result ? (
            <div
              role="status"
              className={`mt-6 w-full rounded-xl border p-4 text-left ${
                result.success
                  ? 'border-success/25 bg-success/[0.06]'
                  : 'border-destructive/25 bg-destructive/[0.06]'
              }`}
            >
              <div
                className={`flex items-start gap-2 text-sm font-medium ${
                  result.success ? 'text-success' : 'text-destructive'
                }`}
              >
                {result.success ? (
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                ) : (
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                )}
                <span>{result.message}</span>
              </div>

              {summary ? (
                <div className="mt-4 grid gap-2 border-t border-success/20 pt-4 sm:grid-cols-3">
                  {summaryItems.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center gap-2.5 rounded-lg border border-border/60 bg-card px-3 py-2.5"
                    >
                      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-success/10 text-success">
                        {item.icon}
                      </span>
                      <div className="min-w-0">
                        <p className="num text-sm font-semibold text-foreground">{item.value}</p>
                        <p className="truncate text-[11px] text-muted-foreground">{item.label}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          <Button
            type="button"
            onClick={handleBackup}
            disabled={isBackingUp}
            size="lg"
            className="mt-6"
          >
            {isBackingUp ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <CloudUpload className="size-4" />
            )}
            {isBackingUp ? 'Memproses backup...' : 'Mulai backup sekarang'}
          </Button>

          <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5" />
            Proses ini tidak menghapus data apa pun dari sistem.
          </p>
        </div>
      </SectionCard>
    </div>
  );
}
