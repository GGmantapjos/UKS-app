import { getUserProfile } from '@/lib/auth';
import { logout } from '@/app/(auth)/login/actions';
import { createClient } from '@/lib/supabase/server';
import Sidebar from '@/components/Sidebar';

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
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20);

    notifications = data || [];
    notificationCount = notifications.filter((n) => !n.is_read).length;
  }

  return (
    <div className="min-h-screen md:flex md:items-start">
      <Sidebar
        role={profile.role}
        fullName={profile.full_name}
        logoutAction={logout}
        notificationCount={notificationCount}
        notifications={notifications}
      />
      <main className="min-w-0 flex-1 px-4 pt-20 pb-24 sm:px-6 md:px-8 md:pt-8 md:pb-12">
        <div className="mx-auto w-full max-w-[1180px] animate-fade">{children}</div>
      </main>
    </div>
  );
}
