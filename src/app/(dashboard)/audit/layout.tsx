import { requireRole } from '@/lib/auth';

export default async function AuditLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Hanya admin yang bisa mengakses Audit Log
  await requireRole('admin');
  
  return <>{children}</>;
}
