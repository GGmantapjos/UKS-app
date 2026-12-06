'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { Loader2, Save } from 'lucide-react';

import { updateStudent } from './actions';
import { StudentFields } from '@/components/forms/student-fields';
import { Button } from '@/components/ui/button';
import { FormError, FormFooter } from '@/components/ui/form';
import { buttonVariants } from '@/components/ui/button-styles';

export function EditStudentFormClient({ student }: { student: any }) {
  const [state, formAction, isPending] = useActionState(updateStudent, null);

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="id" value={student.id} />
      <FormError message={state?.error} />

      <StudentFields student={student} idPrefix="edit-student" />

      <FormFooter note="Perubahan akan langsung tersimpan pada rekam medis siswa.">
        <Link href={`/students/${student.id}`} className={buttonVariants({ variant: 'outline' })}>
          Batal
        </Link>
        <Button type="submit" disabled={isPending}>
          {isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          {isPending ? 'Menyimpan...' : 'Simpan perubahan'}
        </Button>
      </FormFooter>
    </form>
  );
}
