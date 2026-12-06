'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Loader2, PackagePlus } from 'lucide-react';

import { addBatch } from './actions';
import { Button } from '@/components/ui/button';
import { buttonVariants } from '@/components/ui/button-styles';
import { Field, FormError, FormFooter, FormSection, textareaClass } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/ui/page-header';

export default function BatchPageClient({
  medicineId,
  medicineName,
}: {
  medicineId: string;
  medicineName: string;
}) {
  const boundAction = addBatch.bind(null, medicineId);
  const [state, formAction, isPending] = useActionState(boundAction, null);
  const router = useRouter();

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        eyebrow="Inventaris"
        title="Tambah batch"
        description={`${medicineName} — catat stok masuk beserta tanggal kedaluwarsa.`}
        actions={
          <Link href={`/medicines/${medicineId}`} className={buttonVariants({ variant: 'ghost' })}>
            <ArrowLeft className="size-4" />
            Kembali
          </Link>
        }
      />

      <div className="surface p-5 sm:p-7">
        {state?.success ? (
          <div className="mb-5 flex items-start gap-2 rounded-xl border border-success/25 bg-success/[0.06] px-3 py-2.5 text-sm text-success">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
            <span>Batch berhasil ditambahkan. Stok obat otomatis diperbarui.</span>
          </div>
        ) : null}
        <FormError message={state?.error} />

        <form action={formAction} className="mt-2 space-y-6">
          <FormSection
            title="Detail batch"
            description="Nomor lot dan jumlah stok yang masuk."
            icon={<PackagePlus className="size-4" />}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="No. lot / batch" htmlFor="batch-lot">
                <Input id="batch-lot" name="lot_number" type="text" placeholder="Contoh: LOT-2026-001" />
              </Field>

              <Field label="Jumlah" htmlFor="batch-quantity" required>
                <Input
                  id="batch-quantity"
                  name="quantity"
                  type="number"
                  min="1"
                  required
                  placeholder="0"
                />
              </Field>

              <Field label="Tanggal kedaluwarsa" htmlFor="batch-expiry" required>
                <Input id="batch-expiry" name="expiry_date" type="date" required />
              </Field>

              <Field label="Tanggal diterima" htmlFor="batch-received">
                <Input
                  id="batch-received"
                  name="received_at"
                  type="date"
                  defaultValue={new Date().toISOString().split('T')[0]}
                />
              </Field>

              <Field label="Catatan" htmlFor="batch-notes" className="sm:col-span-2">
                <textarea
                  id="batch-notes"
                  name="notes"
                  rows={2}
                  placeholder="Catatan opsional..."
                  className={textareaClass}
                />
              </Field>
            </div>
          </FormSection>

          <FormFooter note="Stok total obat dihitung dari seluruh batch aktif.">
            <Link
              href={`/medicines/${medicineId}`}
              className={buttonVariants({ variant: 'outline' })}
            >
              Batal
            </Link>
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <PackagePlus className="size-4" />
              )}
              {isPending ? 'Menyimpan...' : 'Tambah batch'}
            </Button>
          </FormFooter>
        </form>

        {state?.success ? (
          <button
            type="button"
            onClick={() => router.push(`/medicines/${medicineId}`)}
            className="mt-4 text-sm font-medium text-primary hover:underline"
          >
            Lihat detail obat
          </button>
        ) : null}
      </div>
    </div>
  );
}
