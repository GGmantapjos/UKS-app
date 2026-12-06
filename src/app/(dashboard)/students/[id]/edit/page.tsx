import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth';
import { EditStudentFormClient } from './EditStudentFormClient';
import { PageHeader } from '@/components/ui/page-header';
import { buttonVariants } from '@/components/ui/button-styles';

export default async function EditStudentPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole('admin', 'guru');

  const supabase = await createClient();
  const resolvedParams = await params;
  const studentId = resolvedParams.id;

  const { data: student, error } = await supabase
    .from('students')
    .select('*')
    .eq('id', studentId)
    .single();

  if (error || !student) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Data Master"
        title="Ubah data siswa"
        description={`Perbarui profil dan rekam medis ${student.name}.`}
        actions={
          <Link href={`/students/${studentId}`} className={buttonVariants({ variant: 'ghost' })}>
            <ArrowLeft className="size-4" />
            Kembali
          </Link>
        }
      />

      <div className="surface p-5 sm:p-7">
        <EditStudentFormClient student={student} />
      </div>
    </div>
  );
}
