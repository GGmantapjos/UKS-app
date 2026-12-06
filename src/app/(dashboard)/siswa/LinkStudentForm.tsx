'use client';

import { useActionState } from 'react';
import { AlertCircle, CheckCircle2, Link2, Loader2 } from 'lucide-react';

import { linkStudentToUser } from './actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function LinkStudentForm() {
  const [state, formAction, isPending] = useActionState(linkStudentToUser, null);

  if (state?.success) {
    return (
      <div className="surface mx-auto max-w-lg p-8 text-center">
        <CheckCircle2 className="mx-auto size-10 text-success" />
        <h3 className="mt-3 text-lg font-semibold text-foreground">Berhasil terhubung</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Data siswa Anda berhasil dikaitkan. Halaman akan dimuat ulang...
        </p>
        <script dangerouslySetInnerHTML={{ __html: `setTimeout(() => window.location.reload(), 2000)` }} />
      </div>
    );
  }

  return (
    <div className="surface mx-auto max-w-lg p-8">
      <div className="mb-6 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
          <Link2 className="size-6" />
        </span>
        <h3 className="mt-4 text-lg font-semibold text-foreground">Hubungkan data siswa</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Akun Anda belum terhubung dengan rekam medis UKS. Masukkan NISN dan tanggal lahir
          untuk memverifikasi identitas Anda.
        </p>
      </div>

      {state?.error ? (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2 rounded-xl border border-destructive/25 bg-destructive/[0.06] px-3 py-2.5 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      ) : null}

      <form action={formAction} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="nisn" className="text-sm font-medium text-foreground">
            NISN
          </label>
          <Input id="nisn" name="nisn" type="text" required placeholder="Nomor Induk Siswa Nasional" />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="date_of_birth" className="text-sm font-medium text-foreground">
            Tanggal lahir
          </label>
          <Input id="date_of_birth" name="date_of_birth" type="date" required />
          <p className="text-xs text-muted-foreground">Sesuai dengan yang terdaftar di sekolah.</p>
        </div>

        <Button type="submit" size="lg" className="mt-1 w-full" disabled={isPending}>
          {isPending ? <Loader2 className="size-4 animate-spin" /> : <Link2 className="size-4" />}
          {isPending ? 'Memverifikasi...' : 'Hubungkan data'}
        </Button>
      </form>
    </div>
  );
}
