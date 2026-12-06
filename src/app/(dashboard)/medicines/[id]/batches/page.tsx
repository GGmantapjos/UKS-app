import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth';
import { notFound } from 'next/navigation';
import BatchPageClient from './BatchPageClient';

export default async function BatchesPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole('admin', 'guru');
  const { id } = await params;
  const supabase = await createClient();

  const { data: medicine, error } = await supabase
    .from('medicines')
    .select('id, name')
    .eq('id', id)
    .single();

  if (error || !medicine) notFound();

  return <BatchPageClient medicineId={medicine.id} medicineName={medicine.name} />;
}
