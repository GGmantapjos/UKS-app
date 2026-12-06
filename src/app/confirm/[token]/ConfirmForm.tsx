'use client';

import { useActionState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';

import { confirmReferral } from './actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function ConfirmForm({ token }: { token: string }) {
  const boundAction = confirmReferral.bind(null, token);
  const [state, formAction, isPending] = useActionState(boundAction, null);

  if (state?.success) {
    return (
      <div className="rounded-xl border border-success/25 bg-success/[0.06] p-5 text-center">
        <CheckCircle2 className="mx-auto size-9 text-success" />
        <h3 className="mt-2 text-base font-semibold text-success">Terima kasih!</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Konfirmasi Anda telah berhasil dicatat. Petugas UKS akan menindaklanjuti.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-sm font-semibold text-foreground">Konfirmasi penerimaan informasi</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Dengan mengonfirmasi, Anda menyatakan telah menerima informasi bahwa putra/putri Anda
        dirujuk ke fasilitas kesehatan.
      </p>

      {state?.error ? (
        <div
          role="alert"
          className="mt-3 rounded-xl border border-destructive/25 bg-destructive/[0.06] px-3 py-2.5 text-sm text-destructive"
        >
          {state.error}
        </div>
      ) : null}

      <form action={formAction} className="mt-4 space-y-3.5">
        <div className="space-y-1.5">
          <label htmlFor="parent_name" className="text-sm font-medium text-foreground">
            Nama orang tua/wali <span className="text-destructive">*</span>
          </label>
          <Input
            id="parent_name"
            name="parent_name"
            type="text"
            required
            placeholder="Masukkan nama lengkap"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="message" className="text-sm font-medium text-foreground">
            Pesan <span className="font-normal text-muted-foreground">(opsional)</span>
          </label>
          <textarea
            id="message"
            name="message"
            rows={3}
            className="w-full resize-none rounded-[10px] border border-input bg-card px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25"
            placeholder="Pesan untuk petugas UKS..."
          />
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={isPending}>
          {isPending ? <Loader2 className="size-4 animate-spin" /> : null}
          {isPending ? 'Mengirim...' : 'Saya konfirmasi telah menerima informasi'}
        </Button>
      </form>
    </div>
  );
}
