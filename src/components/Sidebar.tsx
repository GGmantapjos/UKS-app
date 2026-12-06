'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Pill,
  ClipboardList,
  BarChart2,
  Database,
  Heart,
  User2,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  X,
  TrendingUp,
  Shield,
} from 'lucide-react';
import NotificationBell from './NotificationBell';

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  roles: string[];
}

const navItems: NavItem[] = [
  {
    href: '/dashboard',
    label: 'Dashboard',
    icon: <LayoutDashboard size={20} />,
    roles: ['admin', 'guru'],
  },
  {
    href: '/siswa',
    label: 'Portal Siswa',
    icon: <Heart size={20} />,
    roles: ['siswa'],
  },
  {
    href: '/tamu',
    label: 'Portal Tamu',
    icon: <User2 size={20} />,
    roles: ['tamu'],
  },
  {
    href: '/students',
    label: 'Data Siswa',
    icon: <Users size={20} />,
    roles: ['admin', 'guru'],
  },
  {
    href: '/medicines',
    label: 'Obat',
    icon: <Pill size={20} />,
    roles: ['admin', 'guru'],
  },
  {
    href: '/visits',
    label: 'Kunjungan',
    icon: <ClipboardList size={20} />,
    roles: ['admin', 'guru'],
  },
  {
    href: '/reports',
    label: 'Laporan',
    icon: <BarChart2 size={20} />,
    roles: ['admin', 'guru'],
  },
  {
    href: '/analytics',
    label: 'Analitik',
    icon: <TrendingUp size={20} />,
    roles: ['admin', 'guru'],
  },
  {
    href: '/backup',
    label: 'Backup',
    icon: <Database size={20} />,
    roles: ['admin'],
  },
  {
    href: '/audit',
    label: 'Audit Log',
    icon: <Shield size={20} />,
    roles: ['admin'],
  },
];

interface SidebarProps {
  role: string;
  fullName: string;
  logoutAction: () => Promise<void>;
  notificationCount?: number;
  notifications?: any[];
}

export default function Sidebar({ role, fullName, logoutAction, notificationCount = 0, notifications = [] }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleItems = navItems.filter((item) => item.roles.includes(role));

  const isActive = (href: string) => {
    if (href === '/dashboard') return pathname === '/dashboard';
    return pathname.startsWith(href);
  };

  const roleColors: Record<string, string> = {
    admin: 'bg-blue-900/50 text-blue-400 border border-blue-800/50',
    guru: 'bg-emerald-900/50 text-emerald-400 border border-emerald-800/50',
    siswa: 'bg-rose-900/50 text-rose-400 border border-rose-800/50',
    tamu: 'bg-slate-800 text-slate-400 border border-slate-700',
  };

  // Deep Navy Theme styles
  const sidebarContainerClass = `flex flex-col h-full bg-[#182136] border-r border-[#24314b] text-slate-200 transition-all duration-300 ${collapsed ? 'w-16' : 'w-64'}`;
  
  const sidebarContent = (
    <div className={sidebarContainerClass}>
      {/* Logo + Toggle */}
      <div className={`flex items-center border-b border-[#24314b] h-16 px-4 ${collapsed ? 'justify-center' : 'justify-between'}`}>
        {!collapsed && (
          <div className="flex flex-col">
             <span className="text-xl font-bold text-white tracking-tight leading-tight">UKS</span>
             <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest text-[#2563eb]">SMAN CMBBS</span>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition flex-shrink-0"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 py-6 overflow-y-auto custom-scrollbar">
        {!collapsed && (
           <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-widest px-6 mb-3">Navigation</h3>
        )}
        <ul className="space-y-1.5 px-3">
          {visibleItems.map((item) => {
            const active = isActive(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative ${
                    active
                      ? 'bg-[#2563eb]/10 text-blue-400 border border-blue-500/20 shadow-sm'
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent'
                  } ${collapsed ? 'justify-center' : ''}`}
                >
                  <span className={`flex-shrink-0 ${active ? 'text-blue-500' : 'text-slate-500 group-hover:text-slate-300'}`}>
                    {item.icon}
                  </span>
                  {!collapsed && <span>{item.label}</span>}
                  {/* Tooltip when collapsed */}
                  {collapsed && (
                    <span className="absolute left-full ml-3 px-2 py-1.5 bg-slate-800 text-white text-xs font-medium rounded-md shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 transition-opacity">
                      {item.label}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User Info + Logout */}
      <div className={`border-t border-[#24314b] p-4 bg-[#141b2d] ${collapsed ? 'flex justify-center' : ''}`}>
        {!collapsed ? (
          <div className="space-y-4">
            {(role === 'admin' || role === 'guru') && (
              <div className="flex justify-between items-center px-1">
                <span className="text-xs font-semibold text-slate-500 uppercase">Updates</span>
                <NotificationBell initialCount={notificationCount} initialNotifications={notifications} />
              </div>
            )}
            <div className="flex items-center gap-3 bg-[#1e293b] p-2.5 rounded-xl border border-slate-800">
              <div className="h-9 w-9 bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-lg shadow-sm flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-bold">{fullName.charAt(0).toUpperCase()}</span>
              </div>
              <div className="overflow-hidden flex-1">
                <p className="text-sm font-semibold text-slate-200 truncate">{fullName}</p>
                <span className={`text-[10px] px-1.5 py-0.5 rounded uppercase font-bold tracking-wider inline-block mt-0.5 ${roleColors[role] || 'bg-slate-800 text-slate-400'}`}>
                  {role}
                </span>
              </div>
            </div>
            <form action={logoutAction}>
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-sm text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 hover:border-rose-500/20 border border-transparent rounded-xl transition font-medium"
              >
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            </form>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className="h-10 w-10 bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-xl shadow-sm flex items-center justify-center">
              <span className="text-sm font-bold">{fullName.charAt(0).toUpperCase()}</span>
            </div>
            <form action={logoutAction}>
              <button
                type="submit"
                className="p-2 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400 rounded-xl transition"
                aria-label="Logout"
              >
                <LogOut size={18} />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #334155;
          border-radius: 20px;
        }
      `}} />
      
      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-[#182136] border-b border-[#24314b] h-16 flex items-center px-4 gap-3 shadow-sm">
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-lg hover:bg-white/10 text-slate-300 transition"
        >
          <Menu size={22} />
        </button>
        <div className="flex flex-col">
           <span className="text-lg font-bold text-white tracking-tight leading-none">UKS</span>
           <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest mt-1">Medical Center</span>
        </div>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <div
        className={`md:hidden fixed top-0 left-0 bottom-0 z-50 transition-transform duration-300 ease-out ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="relative h-full">
          <button
            onClick={() => setMobileOpen(false)}
            className="absolute top-4 right-[-3rem] p-2 bg-[#182136] rounded-xl shadow-lg border border-[#24314b] text-slate-400 hover:text-white"
          >
            <X size={20} />
          </button>
          {sidebarContent}
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden md:flex flex-shrink-0 sticky top-0 h-screen shadow-xl z-10">
        {sidebarContent}
      </div>
    </>
  );
}
