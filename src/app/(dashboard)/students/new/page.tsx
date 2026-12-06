import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { StudentFormClient } from './StudentFormClient';
import { requireRole } from '@/lib/auth';
import { PageHeader } from '@/components/ui/page-header';
import { buttonVariants } from '@/components/ui/button-styles';

export default async function NewStudentPage() {
  await requireRole('admin', 'guru');

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Data Master"
        title="Tambah siswa"
        description="Lengkapi data profil siswa untuk rekam medis UKS."
        actions={
          <Link href="/students" className={buttonVariants({ variant: 'ghost' })}>
            <ArrowLeft className="size-4" />
            Kembali
          </Link>
        }
      />

      <div className="surface p-5 sm:p-7">
        <StudentFormClient />
      </div>
    </div>
  );
}
