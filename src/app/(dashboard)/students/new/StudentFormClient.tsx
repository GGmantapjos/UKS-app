'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { Loader2, Save } from 'lucide-react';

import { createStudent } from './actions';
import { StudentFields } from '@/components/forms/student-fields';
import { Button } from '@/components/ui/button';
import { FormError, FormFooter } from '@/components/ui/form';
import { buttonVariants } from '@/components/ui/button-styles';

export function StudentFormClient() {
  const [state, formAction, isPending] = useActionState(createStudent, null);

  return (
    <form action={formAction} className="space-y-6">
      <FormError message={state?.error} />

      <StudentFields idPrefix="new-student" />

      <FormFooter note="Pastikan NISN dan tanggal lahir sesuai data sekolah.">
        <Link href="/students" className={buttonVariants({ variant: 'outline' })}>
          Batal
        </Link>
        <Button type="submit" disabled={isPending}>
          {isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          {isPending ? 'Menyimpan...' : 'Simpan siswa'}
        </Button>
      </FormFooter>
    </form>
  );
}
