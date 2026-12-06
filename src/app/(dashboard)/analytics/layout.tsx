import { requireRole } from '@/lib/auth';

export default async function AnalyticsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Admin dan Guru bisa melihat Analitik
  await requireRole('admin', 'guru');
  
  return <>{children}</>;
}
