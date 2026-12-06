'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  ChevronLeft,
  ClipboardList,
  Database,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Pill,
  ShieldCheck,
  TrendingUp,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import NotificationBell from './NotificationBell';

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  roles: string[];
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const groups: NavGroup[] = [
  {
    label: 'Ringkasan',
    items: [
      {
        href: '/dashboard',
        label: 'Dashboard',
        icon: <LayoutDashboard size={18} />,
        roles: ['admin', 'guru'],
      },
      {
        href: '/siswa',
        label: 'Portal Siswa',
        icon: <Heart size={18} />,
        roles: ['siswa'],
      },
      {
        href: '/tamu',
        label: 'Portal Tamu',
        icon: <UserRound size={18} />,
        roles: ['tamu'],
      },
    ],
  },
  {
    label: 'Data',
    items: [
      {
        href: '/students',
        label: 'Data Siswa',
        icon: <Users size={18} />,
        roles: ['admin', 'guru'],
      },
      {
        href: '/medicines',
        label: 'Inventaris Obat',
        icon: <Pill size={18} />,
        roles: ['admin', 'guru'],
      },
      {
        href: '/visits',
        label: 'Kunjungan',
        icon: <ClipboardList size={18} />,
        roles: ['admin', 'guru'],
      },
    ],
  },
  {
    label: 'Insight',
    items: [
      {
        href: '/reports',
        label: 'Laporan',
        icon: <BarChart3 size={18} />,
        roles: ['admin', 'guru'],
      },
      {
        href: '/analytics',
        label: 'Analitik',
        icon: <TrendingUp size={18} />,
        roles: ['admin', 'guru'],
      },
    ],
  },
  {
    label: 'Sistem',
    items: [
      {
        href: '/audit',
        label: 'Audit Log',
        icon: <ShieldCheck size={18} />,
        roles: ['admin'],
      },
      {
        href: '/backup',
        label: 'Backup',
        icon: <Database size={18} />,
        roles: ['admin'],
      },
    ],
  },
];

interface SidebarProps {
  role: string;
  fullName: string;
  logoutAction: () => Promise<void>;
  notificationCount?: number;
  notifications?: any[];
}

const roleLabel: Record<string, string> = {
  admin: 'Administrator',
  guru: 'Petugas UKS',
  siswa: 'Siswa',
  tamu: 'Tamu',
};

const roleBadge: Record<string, string> = {
  admin: 'bg-blue-400/15 text-blue-200 border-blue-300/25',
  guru: 'bg-emerald-400/15 text-emerald-200 border-emerald-300/25',
  siswa: 'bg-rose-400/15 text-rose-200 border-rose-300/25',
  tamu: 'bg-slate-400/15 text-slate-200 border-slate-300/25',
};

function isActivePath(pathname: string, href: string) {
  if (href === '/dashboard') return pathname === '/dashboard';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Sidebar({
  role,
  fullName,
  logoutAction,
  notificationCount = 0,
  notifications = [],
}: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const canSee = (item: NavItem) => item.roles.includes(role);
  const visibleGroups = groups
    .map((group) => ({ ...group, items: group.items.filter(canSee) }))
    .filter((group) => group.items.length > 0);

  const primary = visibleGroups.flatMap((g) => g.items).slice(0, 4);
  const initials = (fullName || 'U').trim().charAt(0).toUpperCase();

  const navList = (
    <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5 scrollbar-slim">
      {visibleGroups.map((group) => (
        <div key={group.label}>
          {!collapsed && (
            <p className="mb-2 px-3 text-[10px] font-semibold tracking-[0.16em] text-slate-500 uppercase">
              {group.label}
            </p>
          )}
          <ul className="space-y-1">
            {group.items.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    title={collapsed ? item.label : undefined}
                    className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-all duration-200 ${
                      active
                        ? 'bg-white/10 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                        : 'text-slate-400 hover:bg-white/[0.06] hover:text-slate-100'
                    } ${collapsed ? 'justify-center' : ''}`}
                  >
                    <span
                      aria-hidden
                      className={`absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-sidebar-primary transition-all duration-200 ${
                        active ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                    <span
                      className={`shrink-0 transition-colors ${
                        active ? 'text-sidebar-primary' : 'text-slate-500 group-hover:text-slate-300'
                      }`}
                    >
                      {item.icon}
                    </span>
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const sidebarBody = (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div
        className={`flex h-16 items-center border-b border-white/8 px-4 ${
          collapsed ? 'justify-center' : 'justify-between'
        }`}
      >
        <Link href={role === 'tamu' ? '/tamu' : role === 'siswa' ? '/siswa' : '/dashboard'} className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[oklch(0.68_0.11_198)] to-[oklch(0.5_0.1_225)] text-white shadow-lg shadow-black/25">
            <Activity size={19} strokeWidth={2.5} />
          </span>
          {!collapsed && (
            <span className="flex flex-col leading-tight">
              <span className="text-[15px] font-semibold tracking-tight text-white">UKS</span>
              <span className="text-[10px] font-medium tracking-[0.14em] text-slate-400 uppercase">
                SMAN CMBBS
              </span>
            </span>
          )}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={`hidden rounded-lg p-1.5 text-slate-500 transition hover:bg-white/10 hover:text-white md:block ${
            collapsed ? 'absolute top-5 left-[54px] z-50 rounded-full bg-sidebar ring-1 ring-white/10' : ''
          }`}
          aria-label={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
        >
          <ChevronLeft size={16} className={`transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} />
        </button>
        <button
          onClick={() => setMobileOpen(false)}
          className="grid size-9 place-items-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white md:hidden"
          aria-label="Tutup menu"
        >
          <X size={18} />
        </button>
      </div>

      {navList}

      <div className="border-t border-white/8 p-3">
        <div className={`mb-2 flex items-center ${collapsed ? 'justify-center' : 'justify-between px-1'}`}>
          {!collapsed && (
            <span className="text-[10px] font-semibold tracking-[0.16em] text-slate-500 uppercase">
              Notifikasi
            </span>
          )}
          <NotificationBell
            initialCount={notificationCount}
            initialNotifications={notifications}
            onDark
          />
        </div>

        <div
          className={`flex items-center gap-3 rounded-xl bg-white/[0.05] p-2 ring-1 ring-white/5 ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-[oklch(0.68_0.11_198)] to-[oklch(0.5_0.1_225)] text-[13px] font-bold text-white">
            {initials}
          </span>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-slate-100">{fullName}</p>
              <span
                className={`mt-0.5 inline-block rounded border px-1.5 py-px text-[9px] font-bold tracking-[0.08em] uppercase ${
                  roleBadge[role] || roleBadge.tamu
                }`}
              >
                {roleLabel[role] || role}
              </span>
            </div>
          )}
        </div>

        <form action={logoutAction} className="mt-2">
          <button
            type="submit"
            className={`flex w-full items-center gap-2 rounded-xl border border-transparent px-3 py-2 text-[13px] font-medium text-slate-400 transition hover:border-rose-400/20 hover:bg-rose-500/10 hover:text-rose-300 ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <LogOut size={16} />
            {!collapsed && <span>Keluar</span>}
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <header className="fixed inset-x-0 top-0 z-40 flex h-14 items-center gap-3 border-b border-border/80 bg-card/90 px-4 backdrop-blur-md md:hidden">
        <button
          onClick={() => setMobileOpen(true)}
          className="grid size-9 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"
          aria-label="Buka menu"
        >
          <Menu size={20} />
        </button>
        <div className="flex items-center gap-2">
          <span className="grid size-7 place-items-center rounded-lg bg-gradient-to-br from-[oklch(0.68_0.11_198)] to-[oklch(0.5_0.1_225)] text-white">
            <Activity size={15} strokeWidth={2.5} />
          </span>
          <span className="text-sm font-semibold tracking-tight text-foreground">UKS</span>
          <span className="text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
            SMAN CMBBS
          </span>
        </div>
        {(role === 'admin' || role === 'guru') && (
          <div className="ml-auto">
            <NotificationBell
              initialCount={notificationCount}
              initialNotifications={notifications}
            />
          </div>
        )}
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm md:hidden animate-fade"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-[272px] transition-transform duration-300 ease-out md:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {sidebarBody}
      </div>

      {/* Desktop sidebar */}
      <div
        className={`sticky top-0 z-20 hidden h-screen shrink-0 transition-[width] duration-300 md:block ${
          collapsed ? 'w-[76px]' : 'w-[248px]'
        }`}
      >
        {sidebarBody}
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
        <ul className="grid grid-cols-5">
          {primary.map((item) => {
            const active = isActivePath(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-colors ${
                    active ? 'text-primary' : 'text-muted-foreground'
                  }`}
                >
                  <span className={active ? 'scale-110 transition-transform' : 'transition-transform'}>
                    {item.icon}
                  </span>
                  <span className="truncate px-1">{item.label.replace('Data ', '').replace('Inventaris ', '')}</span>
                </Link>
              </li>
            );
          })}
          <li>
            <button
              onClick={() => setMobileOpen(true)}
              className="flex w-full flex-col items-center gap-1 py-2.5 text-[10px] font-medium text-muted-foreground transition-colors"
            >
              <Menu size={18} />
              <span>Menu</span>
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}
