import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import EditVisitForm from './EditVisitForm';

export default async function EditVisitPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole('admin', 'guru');

  const { id } = await params;
  const supabase = await createClient();

  const { data: visit, error } = await supabase
    .from('visits')
    .select(`
      id, complaint, diagnosis, action_taken, status, temperature,
      students ( name, class )
    `)
    .eq('id', id)
    .single();

  if (error || !visit) {
    notFound();
  }

  return <EditVisitForm visit={visit as any} />;
}
