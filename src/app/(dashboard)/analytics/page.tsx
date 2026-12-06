'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, Users, Activity, Loader2 } from 'lucide-react';
import { TrendChart } from '@/components/dashboard/TrendChart';
import { ClassDistributionChart } from '@/components/dashboard/ClassDistributionChart';

export default function AnalyticsPage() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [kelas, setKelas] = useState('');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uniqueClasses, setUniqueClasses] = useState<string[]>([]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ year: String(year) });
      if (kelas) params.set('kelas', kelas);

      const res = await fetch(`/api/analytics?${params}`);
      const json = await res.json();
      setData(json);
      if (json.uniqueClasses) setUniqueClasses(json.uniqueClasses);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAnalytics(); }, [year, kelas]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-blue-500" size={32} />
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <TrendingUp size={24} className="text-indigo-600" /> Analitik & Tren Penyakit
          </h2>
          <p className="text-slate-500 mt-1">Data tren kunjungan dan keluhan untuk bahan laporan sekolah</p>
        </div>
        <div className="flex gap-3">
          <select
            value={year}
            onChange={e => setYear(Number(e.target.value))}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {[2024, 2025, 2026, 2027].map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <select
            value={kelas}
            onChange={e => setKelas(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Semua Kelas</option>
            {uniqueClasses.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary cards */}
      {data && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 text-center">
            <Activity className="mx-auto text-blue-600 mb-2" size={24} />
            <p className="text-2xl font-bold text-slate-800">{data.totalVisits}</p>
            <p className="text-xs text-slate-500 mt-1">Total Kunjungan</p>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 text-center">
            <div className="w-6 h-6 mx-auto mb-2 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 text-xs font-bold">✓</div>
            <p className="text-2xl font-bold text-emerald-600">{data.statusBreakdown?.handled || 0}</p>
            <p className="text-xs text-slate-500 mt-1">Tertangani</p>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 text-center">
            <div className="w-6 h-6 mx-auto mb-2 bg-red-100 rounded-full flex items-center justify-center text-red-600 text-xs font-bold">!</div>
            <p className="text-2xl font-bold text-red-600">{data.statusBreakdown?.referred || 0}</p>
            <p className="text-xs text-slate-500 mt-1">Dirujuk</p>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 text-center">
            <Users className="mx-auto text-indigo-600 mb-2" size={24} />
            <p className="text-2xl font-bold text-indigo-600">{data.classDistribution?.length || 0}</p>
            <p className="text-xs text-slate-500 mt-1">Kelas Terdampak</p>
          </div>
        </div>
      )}

      {data && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Trend per Month */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h3 className="font-semibold text-slate-800 mb-4">📈 Tren Kunjungan per Bulan</h3>
            {data.monthlyTrend?.length > 0 ? (
              <TrendChart data={data.monthlyTrend} />
            ) : (
              <p className="text-sm text-slate-500 text-center py-8">Tidak ada data</p>
            )}
          </div>

          {/* Distribution per Class */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h3 className="font-semibold text-slate-800 mb-4">📊 Distribusi per Kelas</h3>
            {data.classDistribution?.length > 0 ? (
              <ClassDistributionChart data={data.classDistribution.slice(0, 10)} />
            ) : (
              <p className="text-sm text-slate-500 text-center py-8">Tidak ada data</p>
            )}
          </div>
        </div>
      )}

      {data && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Complaints */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h3 className="font-semibold text-slate-800 mb-4">🤒 Keluhan Terbanyak</h3>
            {data.topComplaints?.length > 0 ? (
              <div className="space-y-2">
                {data.topComplaints.map((c: any, i: number) => (
                  <div key={i} className="flex items-center justify-between bg-slate-50 px-4 py-2.5 rounded-lg">
                    <span className="text-sm text-slate-700 flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-400">{i + 1}</span>
                      {c.complaint}
                    </span>
                    <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2.5 py-1 rounded-full">{c.count}x</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500 text-center py-8">Tidak ada data</p>
            )}
          </div>

          {/* Top Diagnoses */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h3 className="font-semibold text-slate-800 mb-4">🩺 Diagnosis Terbanyak</h3>
            {data.topDiagnoses?.length > 0 ? (
              <div className="space-y-2">
                {data.topDiagnoses.map((d: any, i: number) => (
                  <div key={i} className="flex items-center justify-between bg-slate-50 px-4 py-2.5 rounded-lg">
                    <span className="text-sm text-slate-700 flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-400">{i + 1}</span>
                      {d.diagnosis}
                    </span>
                    <span className="bg-purple-100 text-purple-700 text-xs font-bold px-2.5 py-1 rounded-full">{d.count}x</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500 text-center py-8">Tidak ada data diagnosis</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
