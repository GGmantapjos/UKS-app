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
} from 'lucide-react';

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
    href: '/backup',
    label: 'Backup',
    icon: <Database size={20} />,
    roles: ['admin'],
  },
];

interface SidebarProps {
  role: string;
  fullName: string;
  logoutAction: () => Promise<void>;
}

export default function Sidebar({ role, fullName, logoutAction }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleItems = navItems.filter((item) => item.roles.includes(role));

  const isActive = (href: string) => {
    if (href === '/dashboard') return pathname === '/dashboard';
    return pathname.startsWith(href);
  };

  const roleColors: Record<string, string> = {
    admin: 'bg-blue-100 text-blue-700',
    guru: 'bg-emerald-100 text-emerald-700',
    siswa: 'bg-rose-100 text-rose-700',
    tamu: 'bg-slate-100 text-slate-700',
  };

  const sidebarContent = (
    <div className={`flex flex-col h-full bg-white border-r border-slate-200 transition-all duration-300 ${collapsed ? 'w-16' : 'w-60'}`}>
      {/* Logo + Toggle */}
      <div className={`flex items-center border-b border-slate-100 h-16 px-3 ${collapsed ? 'justify-center' : 'justify-between'}`}>
        {!collapsed && (
          <span className="text-base font-bold text-blue-600 truncate">UKS Management</span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition flex-shrink-0"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-1 px-2">
          {visibleItems.map((item) => {
            const active = isActive(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition group relative ${
                    active
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  } ${collapsed ? 'justify-center' : ''}`}
                >
                  <span className={`flex-shrink-0 ${active ? 'text-blue-600' : 'text-slate-500 group-hover:text-slate-700'}`}>
                    {item.icon}
                  </span>
                  {!collapsed && <span>{item.label}</span>}
                  {/* Tooltip when collapsed */}
                  {collapsed && (
                    <span className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 transition-opacity">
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
      <div className={`border-t border-slate-100 p-3 ${collapsed ? 'flex justify-center' : ''}`}>
        {!collapsed ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-bold">{fullName.charAt(0).toUpperCase()}</span>
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-medium text-slate-800 truncate">{fullName}</p>
                <span className={`text-xs px-1.5 py-0.5 rounded-full capitalize font-medium ${roleColors[role] || 'bg-slate-100 text-slate-700'}`}>
                  {role}
                </span>
              </div>
            </div>
            <form action={logoutAction}>
              <button
                type="submit"
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:bg-red-50 hover:text-red-600 rounded-lg transition font-medium"
              >
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </form>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div className="h-8 w-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
              <span className="text-sm font-bold">{fullName.charAt(0).toUpperCase()}</span>
            </div>
            <form action={logoutAction}>
              <button
                type="submit"
                className="p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-500 rounded-lg transition"
                aria-label="Logout"
              >
                <LogOut size={16} />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-white border-b border-slate-200 h-14 flex items-center px-4 gap-3">
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 transition"
        >
          <Menu size={20} />
        </button>
        <span className="text-base font-bold text-blue-600">UKS Management</span>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <div
        className={`md:hidden fixed top-0 left-0 bottom-0 z-50 transition-transform duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="relative h-full">
          <button
            onClick={() => setMobileOpen(false)}
            className="absolute top-3 right-[-2.5rem] p-1.5 bg-white rounded-full shadow text-slate-500 hover:text-slate-700"
          >
            <X size={18} />
          </button>
          {/* Force expanded on mobile */}
          <div className="flex flex-col h-full bg-white border-r border-slate-200 w-60">
            <div className="flex items-center justify-between border-b border-slate-100 h-16 px-4">
              <span className="text-base font-bold text-blue-600">UKS Management</span>
            </div>
            <nav className="flex-1 py-4 overflow-y-auto">
              <ul className="space-y-1 px-2">
                {visibleItems.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                          active ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span className={active ? 'text-blue-600' : 'text-slate-500'}>{item.icon}</span>
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <div className="border-t border-slate-100 p-3 space-y-3">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-sm font-bold">{fullName.charAt(0).toUpperCase()}</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800 truncate">{fullName}</p>
                  <span className={`text-xs px-1.5 py-0.5 rounded-full capitalize font-medium ${roleColors[role] || 'bg-slate-100 text-slate-700'}`}>
                    {role}
                  </span>
                </div>
              </div>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:bg-red-50 hover:text-red-600 rounded-lg transition"
                >
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden md:flex flex-shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </div>
    </>
  );
}
