import { getUserProfile } from '@/lib/auth';
import { logout } from '@/app/(auth)/login/actions';
import Link from 'next/link';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getUserProfile();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Navbar */}
      <header className="bg-blue-600 text-white p-4 shadow-sm flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-6">
          <Link href={profile.role === 'siswa' ? '/siswa' : profile.role === 'tamu' ? '/tamu' : '/dashboard'} className="text-xl font-bold">UKS Management</Link>
          <nav className="hidden md:flex gap-4 text-sm font-medium">
            {profile.role !== 'siswa' && profile.role !== 'tamu' && (
              <Link href="/dashboard" className="hover:text-blue-200 transition">Dashboard</Link>
            )}
            {profile.role === 'siswa' && (
              <Link href="/siswa" className="hover:text-blue-200 transition">Portal Siswa</Link>
            )}
            {profile.role === 'tamu' && (
              <Link href="/tamu" className="hover:text-blue-200 transition">Portal Tamu</Link>
            )}
            
            {(profile.role === 'admin' || profile.role === 'guru') && (
              <>
                <Link href="/students" className="hover:text-blue-200 transition">Data Siswa</Link>
                <Link href="/medicines" className="hover:text-blue-200 transition">Obat</Link>
              </>
            )}
            
            {profile.role !== 'tamu' && (
              <Link href="/visits" className="hover:text-blue-200 transition">Kunjungan</Link>
            )}

            {(profile.role === 'admin' || profile.role === 'guru') && (
              <Link href="/reports" className="hover:text-blue-200 transition">Laporan</Link>
            )}
            {profile.role === 'admin' && (
              <Link href="/backup" className="hover:text-blue-200 transition">Backup</Link>
            )}
          </nav>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <div className="text-sm font-medium">{profile.full_name}</div>
            <div className="text-xs text-blue-200 capitalize">{profile.role}</div>
          </div>
          <form action={logout}>
            <button type="submit" className="text-sm bg-blue-700 hover:bg-blue-800 px-3 py-1.5 rounded-md transition font-medium">
              Logout
            </button>
          </form>
        </div>
      </header>
      <main className="flex-1 p-6 w-full max-w-7xl mx-auto">
        {children}
      </main>
    </div>
  );
}
