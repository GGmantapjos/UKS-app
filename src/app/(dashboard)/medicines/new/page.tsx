import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { MedicineFormClient } from './MedicineFormClient';
import { requireRole } from '@/lib/auth';
import { PageHeader } from '@/components/ui/page-header';
import { buttonVariants } from '@/components/ui/button-styles';

export default async function NewMedicinePage() {
  await requireRole('admin', 'guru');

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Data Master"
        title="Tambah obat"
        description="Masukkan data obat ke dalam inventaris UKS."
        actions={
          <Link href="/medicines" className={buttonVariants({ variant: 'ghost' })}>
            <ArrowLeft className="size-4" />
            Kembali
          </Link>
        }
      />

      <div className="surface p-5 sm:p-7">
        <MedicineFormClient />
      </div>
    </div>
  );
}
