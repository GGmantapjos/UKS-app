import { getUserProfile } from '@/lib/auth';
import { logout } from '@/app/(auth)/login/actions';
import Sidebar from '@/components/Sidebar';
import PageTransition from '@/components/PageTransition';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getUserProfile();

  return (
    <div className="min-h-screen flex bg-slate-50">
      <Sidebar
        role={profile.role}
        fullName={profile.full_name}
        logoutAction={logout}
      />
      {/* Main content - offset for mobile top bar */}
      <main className="flex-1 p-6 overflow-auto md:pt-6 pt-20 min-w-0">
        <div className="w-full max-w-7xl mx-auto">
          <PageTransition>
            {children}
          </PageTransition>
        </div>
      </main>
    </div>
  );
}
