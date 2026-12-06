'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { Activity, ArrowLeft, ClipboardList, Loader2, Save, Thermometer } from 'lucide-react';

import { updateVisit } from './actions';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { buttonVariants } from '@/components/ui/button-styles';
import { Field, FormError, FormFooter, FormSection, Select, textareaClass } from '@/components/ui/form';
import { Input } from '@/components/ui/input';

interface Visit {
  id: string;
  complaint: string;
  diagnosis: string | null;
  action_taken: string | null;
  status: string;
  temperature: number | null;
  students: { name: string; class: string } | null;
}

const statusLabels: Record<string, string> = {
  pending: 'Dirawat',
  handled: 'Selesai',
  referred: 'Dirujuk',
};

export default function EditVisitForm({ visit }: { visit: Visit }) {
  const updateVisitWithId = updateVisit.bind(null, visit.id);
  const [state, formAction, isPending] = useActionState(updateVisitWithId, null);

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        eyebrow="Layanan"
        title="Ubah kunjungan"
        description={
          visit.students
            ? `${visit.students.name} · Kelas ${visit.students.class}`
            : 'Perbarui detail penanganan kunjungan.'
        }
        actions={
          <Link href={`/visits/${visit.id}`} className={buttonVariants({ variant: 'ghost' })}>
            <ArrowLeft className="size-4" />
            Kembali
          </Link>
        }
      />

      <div className="surface p-5 sm:p-7">
        <form action={formAction} className="space-y-6">
          <FormError message={state?.error} />

          <FormSection
            title="Keluhan & kondisi"
            description="Perbarui keluhan utama dan hasil pemeriksaan."
            icon={<Activity className="size-4" />}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Keluhan" htmlFor="edit-visit-complaint" required className="sm:col-span-2">
                <textarea
                  id="edit-visit-complaint"
                  name="complaint"
                  required
                  rows={3}
                  defaultValue={visit.complaint}
                  className={textareaClass}
                />
              </Field>

              <Field
                label="Suhu tubuh (°C)"
                htmlFor="edit-visit-temperature"
                icon={<Thermometer className="size-3.5" />}
                hint="Opsional"
              >
                <Input
                  id="edit-visit-temperature"
                  name="temperature"
                  type="number"
                  step="0.1"
                  defaultValue={visit.temperature ?? ''}
                  placeholder="36.5"
                />
              </Field>

              <Field label="Status" htmlFor="edit-visit-status" required>
                <Select
                  id="edit-visit-status"
                  name="status"
                  required
                  defaultValue={visit.status}
                >
                  {Object.entries(statusLabels).map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
          </FormSection>

          <FormSection
            title="Penanganan"
            description="Diagnosis dan tindakan yang sudah dilakukan."
            icon={<ClipboardList className="size-4" />}
          >
            <div className="grid gap-4">
              <Field label="Diagnosis" htmlFor="edit-visit-diagnosis" hint="Opsional">
                <Input
                  id="edit-visit-diagnosis"
                  name="diagnosis"
                  type="text"
                  defaultValue={visit.diagnosis ?? ''}
                />
              </Field>

              <Field label="Tindakan" htmlFor="edit-visit-action" hint="Opsional">
                <textarea
                  id="edit-visit-action"
                  name="action_taken"
                  rows={2}
                  defaultValue={visit.action_taken ?? ''}
                  className={textareaClass}
                />
              </Field>
            </div>
          </FormSection>

          <FormFooter>
            <Link href={`/visits/${visit.id}`} className={buttonVariants({ variant: 'outline' })}>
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
      </div>
    </div>
  );
}
