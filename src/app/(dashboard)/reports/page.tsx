'use client';

import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CalendarRange,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Loader2,
} from 'lucide-react';

import { PageHeader, SectionCard } from '@/components/ui/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, Select } from '@/components/ui/form';

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

export default function ReportsPage() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [isGenerating, setIsGenerating] = useState(false);
  const [preview, setPreview] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const generateReport = async () => {
    setIsGenerating(true);
    setPreview(null);
    setError(null);

    try {
      const res = await fetch(`/api/reports?month=${month}&year=${year}`);
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Gagal membuat laporan');

      setPreview(data);

      // Load PDF libraries on demand so the page stays light until export.
      const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
        import('jspdf'),
        import('jspdf-autotable'),
      ]);

      // Generate PDF
      const doc = new jsPDF();
      const monthName = MONTH_NAMES[month - 1];

      // Header
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text('LAPORAN BULANAN UKS', 105, 20, { align: 'center' });
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text(`Periode: ${monthName} ${year}`, 105, 28, { align: 'center' });

      // Separator line
      doc.setDrawColor(13, 148, 136);
      doc.setLineWidth(0.5);
      doc.line(14, 33, 196, 33);

      // Summary section
      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      doc.text('Ringkasan', 14, 42);

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      const summaryY = 50;
      doc.text(`Total Kunjungan: ${data.summary.totalVisits}`, 14, summaryY);
      doc.text(`Tertangani: ${data.summary.handledCount}`, 14, summaryY + 6);
      doc.text(`Dirujuk: ${data.summary.referredCount}`, 80, summaryY);
      doc.text(`Dirawat/Pending: ${data.summary.pendingCount}`, 80, summaryY + 6);

      // Top complaints
      if (data.topComplaints.length > 0) {
        doc.setFontSize(13);
        doc.setFont('helvetica', 'bold');
        doc.text('Keluhan Terbanyak', 14, summaryY + 18);

        autoTable(doc, {
          startY: summaryY + 22,
          head: [['No', 'Keluhan', 'Jumlah']],
          body: data.topComplaints.map((c: any, i: number) => [
            i + 1,
            c.complaint,
            c.count,
          ]),
          theme: 'striped',
          headStyles: { fillColor: [13, 148, 136] },
          styles: { fontSize: 9 },
          margin: { left: 14, right: 14 },
        });
      }

      // Full visit table
      const finalY = (doc as any).lastAutoTable?.finalY || summaryY + 40;

      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      doc.text('Detail Kunjungan', 14, finalY + 10);

      autoTable(doc, {
        startY: finalY + 14,
        head: [['No', 'Tanggal', 'Siswa', 'Kelas', 'Keluhan', 'Diagnosis', 'Status']],
        body: data.visits.map((v: any, i: number) => [
          i + 1,
          new Date(v.date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }),
          v.studentName,
          v.studentClass,
          v.complaint,
          v.diagnosis,
          v.status === 'handled' ? 'Selesai' : v.status === 'referred' ? 'Dirujuk' : 'Dirawat',
        ]),
        theme: 'striped',
        headStyles: { fillColor: [13, 148, 136] },
        styles: { fontSize: 8, cellPadding: 2 },
        columnStyles: {
          0: { cellWidth: 10 },
          1: { cellWidth: 22 },
          4: { cellWidth: 35 },
          5: { cellWidth: 35 },
        },
        margin: { left: 14, right: 14 },
      });

      // Footer
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(128);
        doc.text(
          `Dicetak pada ${new Date().toLocaleDateString('id-ID')} | Halaman ${i} / ${pageCount}`,
          105, 290, { align: 'center' }
        );
      }

      // Download
      doc.save(`Laporan_UKS_${monthName}_${year}.pdf`);
    } catch (err: any) {
      console.error('Report error:', err);
      setError(err?.message || 'Terjadi kesalahan saat membuat laporan.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Laporan"
        title="Laporan bulanan"
        description="Rekap kunjungan per bulan, siap diunduh sebagai PDF untuk arsip sekolah."
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <SectionCard
            title="Periode laporan"
            description="Pilih bulan dan tahun yang ingin diekspor."
          >
            <div className="space-y-4">
              <Field label="Bulan" htmlFor="report-month" icon={<CalendarRange className="size-3.5" />}>
                <Select
                  id="report-month"
                  value={month}
                  onChange={(e) => setMonth(Number(e.target.value))}
                >
                  {MONTH_NAMES.map((name, i) => (
                    <option key={i} value={i + 1}>{name}</option>
                  ))}
                </Select>
              </Field>

              <Field label="Tahun" htmlFor="report-year">
                <Select
                  id="report-year"
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                >
                  {[2024, 2025, 2026, 2027].map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </Select>
              </Field>

              <Button
                type="button"
                onClick={generateReport}
                disabled={isGenerating}
                className="w-full"
              >
                {isGenerating ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Download className="size-4" />
                )}
                {isGenerating ? 'Membuat PDF...' : 'Unduh PDF'}
              </Button>

              <p className="text-xs text-muted-foreground">
                PDF berisi ringkasan, keluhan terbanyak, dan detail seluruh kunjungan pada periode terpilih.
              </p>
            </div>
          </SectionCard>
        </div>

        <div className="space-y-4 lg:col-span-2">
          {error ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-destructive/25 bg-destructive/[0.06] px-3 py-2.5 text-sm text-destructive"
            >
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          {preview ? (
            <>
              <div className="stagger grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  label="Total Kunjungan"
                  value={preview.summary.totalVisits}
                  icon={<Activity className="size-4" />}
                  tone="primary"
                />
                <StatCard
                  label="Tertangani"
                  value={preview.summary.handledCount}
                  icon={<CheckCircle2 className="size-4" />}
                  tone="success"
                />
                <StatCard
                  label="Dirujuk"
                  value={preview.summary.referredCount}
                  icon={<AlertTriangle className="size-4" />}
                  tone="danger"
                />
                <StatCard
                  label="Dirawat"
                  value={preview.summary.pendingCount}
                  icon={<Clock className="size-4" />}
                  tone="warning"
                />
              </div>

              {preview.topComplaints.length > 0 ? (
                <SectionCard
                  title="Keluhan terbanyak"
                  description={`${MONTH_NAMES[preview.month - 1]} ${preview.year}`}
                >
                  <ol className="space-y-2">
                    {preview.topComplaints.map((c: any, i: number) => (
                      <li
                        key={i}
                        className="flex items-center gap-3 rounded-lg border border-border/60 bg-muted/30 px-3 py-2"
                      >
                        <span className="num grid size-6 shrink-0 place-items-center rounded-md bg-card text-xs font-semibold text-muted-foreground">
                          {i + 1}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm text-foreground">
                          {c.complaint}
                        </span>
                        <Badge variant="primarySoft">{c.count}x</Badge>
                      </li>
                    ))}
                  </ol>
                </SectionCard>
              ) : null}

              <div className="flex items-center gap-2 rounded-xl border border-success/25 bg-success/[0.06] px-3 py-2.5 text-sm text-success">
                <CheckCircle2 className="size-4 shrink-0" />
                <span>PDF berhasil dibuat dan otomatis tersimpan di folder Downloads.</span>
              </div>
            </>
          ) : (
            <SectionCard flush>
              <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
                <span className="grid size-12 place-items-center rounded-2xl bg-muted text-muted-foreground">
                  <FileText className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-foreground">Belum ada laporan</p>
                  <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
                    Pilih periode lalu tekan <span className="font-medium text-foreground">Unduh PDF</span> untuk melihat ringkasan di sini.
                  </p>
                </div>
              </div>
            </SectionCard>
          )}
        </div>
      </div>
    </div>
  );
}
