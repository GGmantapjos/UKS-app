'use client';

import { useActionState, useState, useTransition } from 'react';
import Link from 'next/link';
import { AlertCircle, Eye, Loader2, LogIn } from 'lucide-react';

import { login, loginAsGuest } from './actions';
import { AuthShell } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

function ErrorAlert({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-xl border border-destructive/25 bg-destructive/[0.06] px-3 py-2.5 text-sm text-destructive"
    >
      <AlertCircle className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
}

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(login, null);
  const [guestPending, startGuestTransition] = useTransition();
  const [guestError, setGuestError] = useState<string | null>(null);

  const handleGuestLogin = () => {
    setGuestError(null);
    startGuestTransition(async () => {
      const result = await loginAsGuest();
      if (result?.error) {
        setGuestError(result.error);
      }
    });
  };

  return (
    <AuthShell
      eyebrow="Masuk ke UKS"
      title="Selamat datang kembali"
      description="Masuk untuk mengelola layanan UKS SMAN CMBBS."
      footer={
        <>
          Belum punya akun?{' '}
          <Link href="/register" className="font-medium text-primary hover:underline">
            Daftar di sini
          </Link>
        </>
      }
    >
      <div className="space-y-4">
        {state?.error ? <ErrorAlert>{state.error}</ErrorAlert> : null}
        {guestError ? <ErrorAlert>{guestError}</ErrorAlert> : null}

        <form action={formAction} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="email" className="text-sm font-medium text-foreground">
              Email
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="nama@smancmbbs.sch.id"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="password" className="text-sm font-medium text-foreground">
              Password
            </label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              placeholder="Masukkan password"
            />
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={isPending}>
            {isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <LogIn className="size-4" />
            )}
            {isPending ? 'Memproses...' : 'Masuk'}
          </Button>
        </form>

        <div className="flex items-center gap-3 py-1">
          <span className="h-px flex-1 bg-border" />
          <span className="text-[10px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            atau
          </span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <div>
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full"
            onClick={handleGuestLogin}
            disabled={guestPending}
          >
            {guestPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Eye className="size-4" />
            )}
            {guestPending ? 'Masuk sebagai tamu...' : 'Masuk sebagai tamu'}
          </Button>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            Mode baca saja &middot; hanya melihat data hari ini
          </p>
        </div>
      </div>
    </AuthShell>
  );
}
