import { getUserProfile } from '@/lib/auth';
import { logout } from '@/app/(auth)/login/actions';
import { createClient } from '@/lib/supabase/server';
import Sidebar from '@/components/Sidebar';
import PageTransition from '@/components/PageTransition';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getUserProfile();

  // Fetch notification count for admin/guru
  let notificationCount = 0;
  let notifications: any[] = [];

  if (profile.role === 'admin' || profile.role === 'guru') {
    const supabase = await createClient();
    const { data, count } = await supabase
      .from('notifications')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .limit(20);

    notifications = data || [];
    notificationCount = notifications.filter(n => !n.is_read).length;
  }

  return (
    <div className="min-h-screen flex bg-slate-50">
      <Sidebar
        role={profile.role}
        fullName={profile.full_name}
        logoutAction={logout}
        notificationCount={notificationCount}
        notifications={notifications}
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
