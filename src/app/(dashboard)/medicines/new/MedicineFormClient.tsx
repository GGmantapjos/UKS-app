'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { CalendarDays, Loader2, Package, Pill, Save, Tag } from 'lucide-react';

import { createMedicine } from './actions';
import { Button } from '@/components/ui/button';
import { buttonVariants } from '@/components/ui/button-styles';
import { Field, FormError, FormFooter, FormSection, Select, textareaClass } from '@/components/ui/form';
import { Input } from '@/components/ui/input';

export function MedicineFormClient() {
  const [state, formAction, isPending] = useActionState(createMedicine, null);

  return (
    <form action={formAction} className="space-y-6">
      <FormError message={state?.error} />

      <FormSection
        title="Informasi obat"
        description="Nama, kategori, dan satuan pemakaian."
        icon={<Pill className="size-4" />}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nama obat" htmlFor="medicine-name" required className="sm:col-span-2">
            <Input
              id="medicine-name"
              name="name"
              type="text"
              required
              placeholder="Contoh: Paracetamol 500mg"
            />
          </Field>

          <Field label="Kategori" htmlFor="medicine-category" required icon={<Tag className="size-3.5" />}>
            <Select id="medicine-category" name="category" required defaultValue="">
              <option value="">Pilih kategori</option>
              <option value="Obat Ringan">Obat Ringan</option>
              <option value="Obat Keras">Obat Keras</option>
              <option value="Peralatan Medis">Peralatan Medis</option>
              <option value="Salep/Topikal">Salep/Topikal</option>
              <option value="Cair/Sirup">Cair/Sirup</option>
              <option value="Lainnya">Lainnya</option>
            </Select>
          </Field>

          <Field label="Satuan" htmlFor="medicine-unit" required icon={<Package className="size-3.5" />}>
            <Input
              id="medicine-unit"
              name="unit"
              type="text"
              required
              placeholder="Contoh: Tablet, botol, strip"
            />
          </Field>

          <Field
            label="Tanggal kedaluwarsa"
            htmlFor="medicine-expiry"
            icon={<CalendarDays className="size-3.5" />}
            hint="Boleh dikosongkan bila belum diketahui."
          >
            <Input id="medicine-expiry" name="expiry_date" type="date" />
          </Field>

          <Field label="Deskripsi / catatan" htmlFor="medicine-description">
            <textarea
              id="medicine-description"
              name="description"
              rows={3}
              placeholder="Informasi penggunaan atau penyimpanan"
              className={textareaClass}
            />
          </Field>
        </div>
      </FormSection>

      <FormSection
        title="Stok awal"
        description="Jumlah yang tersedia saat ini dan batas minimum peringatan."
        icon={<Package className="size-4" />}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Stok awal" htmlFor="medicine-stock" required>
            <Input
              id="medicine-stock"
              name="stock"
              type="number"
              required
              min="0"
              placeholder="0"
            />
          </Field>

          <Field
            label="Batas minimum stok"
            htmlFor="medicine-min"
            required
            hint="Peringatan muncul saat stok menyentuh angka ini."
          >
            <Input
              id="medicine-min"
              name="min_threshold"
              type="number"
              required
              min="1"
              placeholder="5"
            />
          </Field>
        </div>
      </FormSection>

      <FormFooter note="Data obat dapat diperbarui kapan saja dari halaman detail.">
        <Link href="/medicines" className={buttonVariants({ variant: 'outline' })}>
          Batal
        </Link>
        <Button type="submit" disabled={isPending}>
          {isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          {isPending ? 'Menyimpan...' : 'Simpan obat'}
        </Button>
      </FormFooter>
    </form>
  );
}
