'use client';

import { useState } from 'react';
import { FileText, Download, Loader2 } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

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

  const generateReport = async () => {
    setIsGenerating(true);
    setPreview(null);

    try {
      const res = await fetch(`/api/reports?month=${month}&year=${year}`);
      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      setPreview(data);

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
      doc.setDrawColor(59, 130, 246);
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
          headStyles: { fillColor: [59, 130, 246] },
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
        headStyles: { fillColor: [59, 130, 246] },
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
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Laporan Bulanan</h2>
        <p className="text-slate-500 mt-1">Export rekap kunjungan per bulan ke format PDF</p>
      </div>

      <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-100 mb-8">
        <div className="flex flex-col sm:flex-row gap-4 items-end mb-8">
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 mb-1">Bulan</label>
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {MONTH_NAMES.map((name, i) => (
                <option key={i} value={i + 1}>{name}</option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 mb-1">Tahun</label>
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {[2024, 2025, 2026, 2027].map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
          <button
            onClick={generateReport}
            disabled={isGenerating}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-6 rounded-lg flex items-center gap-2 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-sm border-0 whitespace-nowrap"
          >
            {isGenerating ? (
              <><Loader2 size={18} className="animate-spin" /> Generating...</>
            ) : (
              <><Download size={18} /> Download PDF</>
            )}
          </button>
        </div>

        {/* Preview section */}
        {preview && (
          <div className="border-t border-slate-100 pt-6">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <FileText size={18} className="text-blue-600" />
              Preview: {MONTH_NAMES[preview.month - 1]} {preview.year}
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
              <div className="bg-blue-50 p-4 rounded-lg text-center">
                <p className="text-2xl font-bold text-blue-700">{preview.summary.totalVisits}</p>
                <p className="text-xs text-blue-600 mt-1">Total Kunjungan</p>
              </div>
              <div className="bg-emerald-50 p-4 rounded-lg text-center">
                <p className="text-2xl font-bold text-emerald-700">{preview.summary.handledCount}</p>
                <p className="text-xs text-emerald-600 mt-1">Tertangani</p>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg text-center">
                <p className="text-2xl font-bold text-orange-700">{preview.summary.referredCount}</p>
                <p className="text-xs text-orange-600 mt-1">Dirujuk</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-lg text-center">
                <p className="text-2xl font-bold text-slate-700">{preview.summary.pendingCount}</p>
                <p className="text-xs text-slate-600 mt-1">Pending</p>
              </div>
            </div>

            {preview.topComplaints.length > 0 && (
              <div className="mb-6">
                <h4 className="text-sm font-semibold text-slate-700 mb-2">Keluhan Terbanyak</h4>
                <div className="space-y-2">
                  {preview.topComplaints.map((c: any, i: number) => (
                    <div key={i} className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded-lg">
                      <span className="text-sm text-slate-700">{c.complaint}</span>
                      <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-1 rounded-full">{c.count}x</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <p className="text-sm text-slate-500 italic text-center">
              ✅ PDF telah ter-download otomatis ke folder Downloads Anda.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
