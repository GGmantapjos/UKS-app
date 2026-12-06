import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth';
import { VisitFormClient } from './VisitFormClient';
import { PageHeader } from '@/components/ui/page-header';
import { buttonVariants } from '@/components/ui/button-styles';

export default async function NewVisitPage() {
  await requireRole('admin', 'guru');

  const supabase = await createClient();

  const { data: students } = await supabase
    .from('students')
    .select('id, name, class, nisn')
    .order('name');
  const { data: medicines } = await supabase
    .from('medicines')
    .select('id, name, stock')
    .gt('stock', 0)
    .order('name');

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Layanan"
        title="Catat kunjungan"
        description="Masukkan detail kondisi siswa dan penanganan yang diberikan."
        actions={
          <Link href="/visits" className={buttonVariants({ variant: 'ghost' })}>
            <ArrowLeft className="size-4" />
            Kembali
          </Link>
        }
      />

      <div className="surface p-5 sm:p-7">
        <VisitFormClient students={students || []} medicines={medicines || []} />
      </div>
    </div>
  );
}
