'use client';

import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { Filter, X, ArrowUp, ArrowDown } from 'lucide-react';

export interface DashboardData {
  stats: {
    totalVisits: number;
    handledVisits: number;
    referredVisits: number;
    pendingVisits: number;
  };
  monthlyTrends: {
    month: string;
    handled: number;
    referred: number;
    pending: number;
  }[];
  classDistribution: {
    name: string;
    value: number;
  }[];
  topComplaints: {
    name: string;
    count: number;
  }[];
  lowStockItems: {
    name: string;
    stock: number;
    threshold: number;
  }[];
  programOverview: {
    totalStudents: number;
    totalMedicines: number;
  };
}

const COLORS = ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe']; // Blues
const PIE_COLORS = ['#1e40af', '#3b82f6', '#10b981', '#34d399', '#64748b']; // Navy, Blue, Greens, Slate

export default function AdvancedDashboardClient({ data }: { data: DashboardData }) {
  const [activeFilter, setActiveFilter] = useState('All');

  // Dummy pills for UI
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <div className="bg-slate-50 min-h-screen text-slate-800 font-sans">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 px-2">
        <h1 className="text-2xl font-black tracking-tight text-slate-900 uppercase">DASHBOARD</h1>
      </div>


      {/* 4 STAT CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        
        {/* Card 1 */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 relative overflow-hidden flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
             <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">Total Kunjungan</span>
             <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-bold">ALL</div>
          </div>
          <div>
            <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">{data.stats.totalVisits.toLocaleString()}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] font-bold text-slate-500">SEMESTER INI</span>
              <span className="text-[10px] font-bold text-emerald-500 flex items-center bg-emerald-50 px-1.5 py-0.5 rounded"><ArrowUp size={10} className="mr-0.5"/> Aktif</span>
            </div>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 relative overflow-hidden flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
             <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">Siswa Ditangani</span>
             <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-bold">OK</div>
          </div>
          <div>
            <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">{data.stats.handledVisits.toLocaleString()}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] font-bold text-slate-500">DARI TOTAL</span>
              <span className="text-[10px] font-bold text-indigo-500 flex items-center bg-indigo-50 px-1.5 py-0.5 rounded">
                {((data.stats.handledVisits / (data.stats.totalVisits || 1)) * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 relative overflow-hidden flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
             <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">Siswa Dirujuk</span>
             <div className="w-8 h-8 rounded-lg bg-rose-100 flex items-center justify-center text-rose-600 text-xs font-bold">RS</div>
          </div>
          <div>
            <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">{data.stats.referredVisits.toLocaleString()}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] font-bold text-slate-500">DARI TOTAL</span>
              <span className="text-[10px] font-bold text-rose-500 flex items-center bg-rose-50 px-1.5 py-0.5 rounded">
                <ArrowUp size={10} className="mr-0.5"/> {((data.stats.referredVisits / (data.stats.totalVisits || 1)) * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 relative overflow-hidden flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
             <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">Sedang di UKS</span>
             <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center text-orange-600 text-xs font-bold">TGH</div>
          </div>
          <div>
            <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">{data.stats.pendingVisits.toLocaleString()}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] font-bold text-slate-500">PASIEN AKTIF</span>
              <span className="text-[10px] font-bold text-orange-500 flex items-center bg-orange-50 px-1.5 py-0.5 rounded">
                Pending
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* MIDDLE SECTION - CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        
        {/* Main Chart - Stacked Bar */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-8 shadow-sm border border-slate-100 flex flex-col">
           <div className="flex justify-between items-end mb-8">
             <div>
               <h3 className="text-lg font-bold text-slate-900">Distribusi Kunjungan Bulanan</h3>
               <div className="flex gap-4 mt-2">
                 <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-emerald-400"></div><span className="text-xs text-slate-500 font-medium">Ditangani</span></div>
                 <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-rose-400"></div><span className="text-xs text-slate-500 font-medium">Dirujuk</span></div>
                 <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-orange-400"></div><span className="text-xs text-slate-500 font-medium">Pending</span></div>
               </div>
             </div>
             <div className="hidden sm:flex items-center text-xs font-bold text-emerald-500 bg-emerald-50 px-2 py-1 rounded">
               <ArrowUp size={12} className="mr-1"/> Tren Naik
             </div>
           </div>
           
           <div className="h-72 w-full mt-auto">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={data.monthlyTrends} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                 <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} dy={10} />
                 <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                 <Tooltip 
                   cursor={{fill: '#f8fafc'}}
                   contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }}
                 />
                 <Bar dataKey="handled" stackId="a" fill="#34d399" radius={[0, 0, 4, 4]} />
                 <Bar dataKey="referred" stackId="a" fill="#fb7185" />
                 <Bar dataKey="pending" stackId="a" fill="#fbbf24" radius={[4, 4, 0, 0]} />
               </BarChart>
             </ResponsiveContainer>
           </div>
        </div>

        {/* Right Side - Donut & Horizontal Bars */}
        <div className="flex flex-col gap-6">
          
          {/* Donut Chart */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 h-64 flex flex-col relative">
            <h3 className="text-sm font-bold text-slate-800 mb-2">Kunjungan Berdasarkan Kelas</h3>
            <div className="flex-1 w-full relative">
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                   <Pie
                     data={data.classDistribution}
                     cx="30%"
                     cy="50%"
                     innerRadius={50}
                     outerRadius={75}
                     paddingAngle={2}
                     dataKey="value"
                     stroke="none"
                   >
                     {data.classDistribution.map((entry, index) => (
                       <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                     ))}
                   </Pie>
                   <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}/>
                 </PieChart>
               </ResponsiveContainer>
               
               {/* Custom Legend placed absolutely on the right */}
               <div className="absolute top-1/2 right-0 -translate-y-1/2 flex flex-col gap-3 w-[50%]">
                 {data.classDistribution.slice(0, 4).map((entry, idx) => (
                   <div key={idx} className="flex items-center justify-between">
                     <div className="flex items-center gap-2">
                       <div className="w-3 h-3 rounded" style={{backgroundColor: PIE_COLORS[idx % PIE_COLORS.length]}}></div>
                       <span className="text-xs font-semibold text-slate-600 truncate max-w-[60px]">{entry.name}</span>
                     </div>
                     <span className="text-xs font-bold text-slate-900">{entry.value}</span>
                   </div>
                 ))}
               </div>
               
               {/* Center text in donut */}
               <div className="absolute top-1/2 left-[30%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none">
                 <span className="text-lg font-extrabold text-slate-900 leading-none">{data.stats.totalVisits}</span>
                 <span className="text-[9px] font-bold text-slate-400 uppercase">Total</span>
               </div>
            </div>
          </div>

          {/* Horizontal Bar - Top Complaints */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex-1 flex flex-col">
            <h3 className="text-sm font-bold text-slate-800 mb-6">Proporsi Keluhan Terbanyak</h3>
            <div className="space-y-4">
              {data.topComplaints.map((item, idx) => {
                const max = Math.max(...data.topComplaints.map(t => t.count), 1);
                const percentage = (item.count / max) * 100;
                return (
                  <div key={idx} className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-slate-600">{item.name}</span>
                      <span className="font-bold text-slate-900">{item.count}</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5">
                      <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${percentage}%` }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          
        </div>
      </div>

      {/* BOTTOM SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-8">
        
        {/* Table - Inventory Breakdown */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
           <h3 className="text-sm font-bold text-slate-800 mb-6 border-b border-slate-100 pb-4">Status Stok Obat Kritis</h3>
           
           <div className="grid grid-cols-12 gap-4 px-2 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-900 text-white rounded-t-lg mt-2">
             <div className="col-span-6">Nama Obat</div>
             <div className="col-span-3 text-right">Sisa Stok</div>
             <div className="col-span-3 text-center">Status</div>
           </div>
           
           <div className="flex flex-col">
             {data.lowStockItems.length > 0 ? (
               data.lowStockItems.map((item, idx) => (
                 <div key={idx} className="grid grid-cols-12 gap-4 items-center px-2 py-3 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors cursor-pointer">
                   <div className="col-span-6 text-sm font-semibold text-slate-700 truncate">{item.name}</div>
                   <div className="col-span-3 text-sm font-bold text-slate-900 text-right">{item.stock} <span className="text-[10px] font-medium text-slate-400">/ {item.threshold}</span></div>
                   <div className="col-span-3 flex justify-center">
                     <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-red-100 text-red-600 w-16 text-center">Kritis</span>
                   </div>
                 </div>
               ))
             ) : (
               <div className="py-6 text-center text-sm text-slate-500">Semua stok obat aman.</div>
             )}
           </div>
        </div>

        {/* Generic Overview */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
           <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-6">
             <h3 className="text-sm font-bold text-slate-800">Program Overview</h3>
             <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Data Live</span>
           </div>
           
           <div className="grid grid-cols-2 gap-8 mt-8">
              <div className="flex flex-col items-start border-l-2 border-emerald-400 pl-4">
                <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider mb-1">TOTAL OBAT</span>
                <span className="text-4xl font-extrabold text-slate-900">{data.programOverview.totalMedicines}</span>
                <span className="text-[10px] font-medium text-slate-400 mt-2">Tercatat di Gudang UKS</span>
              </div>
              
              <div className="flex flex-col items-start border-l-2 border-blue-400 pl-4">
                <span className="text-[10px] font-bold text-blue-500 uppercase tracking-wider mb-1">DATA SISWA</span>
                <span className="text-4xl font-extrabold text-slate-900">{data.programOverview.totalStudents}</span>
                <span className="text-[10px] font-medium text-slate-400 mt-2">Terdaftar di Sistem UKS</span>
              </div>
           </div>
        </div>

      </div>

    </div>
  );
}
