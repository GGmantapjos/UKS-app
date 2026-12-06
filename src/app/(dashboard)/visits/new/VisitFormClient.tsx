'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import {
  Activity,
  ExternalLink,
  Loader2,
  MessageCircle,
  Pill,
  Save,
  Thermometer,
  UserRound,
} from 'lucide-react';

import { createVisit } from './actions';
import { Button } from '@/components/ui/button';
import { buttonVariants } from '@/components/ui/button-styles';
import { Field, FormError, FormFooter, FormSection, Select, textareaClass } from '@/components/ui/form';
import { Input } from '@/components/ui/input';

export function VisitFormClient({ students, medicines }: { students: any[]; medicines: any[] }) {
  const [state, formAction, isPending] = useActionState(createVisit, null);

  // If referral notification is available, show success + WA link
  if (state?.success && state?.referred) {
    return (
      <div className="py-4 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-success/10 text-success">
          <MessageCircle className="size-8" />
        </span>

        <h3 className="mt-4 text-lg font-semibold text-foreground">Kunjungan berhasil disimpan</h3>
        <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
          Siswa <strong className="text-foreground">{state.studentName}</strong> telah dirujuk ke
          RS/Puskesmas. Kirim pemberitahuan ke orang tua/wali melalui WhatsApp.
        </p>

        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <a
            href={state.waLink}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: 'success' })}
          >
            <MessageCircle className="size-4" />
            Kirim via WhatsApp
            <ExternalLink className="size-3.5" />
          </a>
          <Link href="/visits" className={buttonVariants({ variant: 'outline' })}>
            Kembali ke daftar kunjungan
          </Link>
        </div>

        <p className="mt-4 text-xs text-muted-foreground">
          Tombol WhatsApp membuka aplikasi dengan pesan otomatis yang sudah disiapkan.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-6">
      <FormError message={state?.error} />

      <FormSection
        title="Siswa & keluhan"
        description="Pilih siswa dan catat keluhan utama saat datang."
        icon={<UserRound className="size-4" />}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Siswa" htmlFor="visit-student" required className="sm:col-span-2">
            <Select id="visit-student" name="student_id" required defaultValue="">
              <option value="" disabled>
                Pilih siswa berdasarkan nama / kelas...
              </option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} — Kelas {s.class} ({s.nisn})
                </option>
              ))}
            </Select>
          </Field>

          <Field
            label="Keluhan utama"
            htmlFor="visit-complaint"
            required
            icon={<Activity className="size-3.5" />}
            className="sm:col-span-2"
          >
            <Input
              id="visit-complaint"
              name="complaint"
              type="text"
              required
              placeholder="Contoh: Pusing dan mual setelah olahraga"
            />
          </Field>

          <Field
            label="Suhu tubuh (°C)"
            htmlFor="visit-temperature"
            icon={<Thermometer className="size-3.5" />}
            hint="Opsional, isi bila sudah diukur."
          >
            <Input
              id="visit-temperature"
              name="temperature"
              type="number"
              step="0.1"
              placeholder="36.5"
            />
          </Field>

          <Field label="Status kunjungan" htmlFor="visit-status" required>
            <Select id="visit-status" name="status" required defaultValue="handled">
              <option value="handled">Selesai (tertangani)</option>
              <option value="pending">Sedang dirawat di UKS</option>
              <option value="referred">Dirujuk ke RS/Puskesmas</option>
            </Select>
          </Field>
        </div>
      </FormSection>

      <FormSection
        title="Penanganan"
        description="Diagnosis, tindakan, dan obat yang diberikan."
        icon={<Activity className="size-4" />}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Diagnosis singkat" htmlFor="visit-diagnosis" className="sm:col-span-2">
            <Input
              id="visit-diagnosis"
              name="diagnosis"
              type="text"
              placeholder="Contoh: Gejala dehidrasi ringan"
            />
          </Field>

          <Field label="Tindakan / penanganan" htmlFor="visit-action" className="sm:col-span-2">
            <textarea
              id="visit-action"
              name="action_taken"
              rows={2}
              placeholder="Contoh: Diberi minum hangat, istirahat 30 menit"
              className={textareaClass}
            />
          </Field>

          <div className="rounded-xl border border-border/70 bg-muted/40 p-4 sm:col-span-2">
            <Field
              label="Pemberian obat"
              htmlFor="visit-medicine"
              icon={<Pill className="size-3.5" />}
              hint="Memilih obat otomatis mengurangi stok sebanyak 1 satuan."
            >
              <Select id="visit-medicine" name="medicine_id" defaultValue="" className="bg-card">
                <option value="">Tidak ada obat diberikan</option>
                {medicines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} (sisa stok: {m.stock})
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </div>
      </FormSection>

      <FormFooter note="Kunjungan dapat diubah kembali setelah disimpan.">
        <Link href="/visits" className={buttonVariants({ variant: 'outline' })}>
          Batal
        </Link>
        <Button type="submit" disabled={isPending}>
          {isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          {isPending ? 'Menyimpan...' : 'Simpan kunjungan'}
        </Button>
      </FormFooter>
    </form>
  );
}
