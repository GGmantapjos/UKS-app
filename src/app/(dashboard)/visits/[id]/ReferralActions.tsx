'use client';

import { useActionState } from 'react';
import { Loader2, Plus } from 'lucide-react';

import { addReferralFollowup } from './actions';
import { Button } from '@/components/ui/button';
import { Field, Select, textareaClass } from '@/components/ui/form';
import { Input } from '@/components/ui/input';

const STATUS_OPTIONS = [
  { value: 'picked_up', label: 'Sudah Dijemput' },
  { value: 'at_hospital', label: 'Di RS/Puskesmas' },
  { value: 'result_received', label: 'Hasil Diterima' },
  { value: 'closed', label: 'Selesai/Ditutup' },
];

export default function ReferralActions({
  visitId,
  currentStatus,
}: {
  visitId: string;
  currentStatus: string;
}) {
  const boundAction = addReferralFollowup.bind(null, visitId);
  const [state, formAction, isPending] = useActionState(boundAction, null);

  // Filter options to only show statuses that come after current
  const statusOrder = ['waiting_pickup', 'picked_up', 'at_hospital', 'result_received', 'closed'];
  const currentIdx = statusOrder.indexOf(currentStatus);
  const availableStatuses = STATUS_OPTIONS.filter((s) => statusOrder.indexOf(s.value) > currentIdx);

  return (
    <div className="border-t border-border/70 pt-5">
      <h4 className="text-sm font-semibold text-foreground">Tambah update rujukan</h4>
      <p className="mt-0.5 text-xs text-muted-foreground">
        Catat perkembangan penanganan di fasilitas kesehatan.
      </p>

      {state?.error ? (
        <div
          role="alert"
          className="mt-3 rounded-xl border border-destructive/25 bg-destructive/[0.06] px-3 py-2.5 text-sm text-destructive"
        >
          {state.error}
        </div>
      ) : null}
      {state?.success ? (
        <div className="mt-3 rounded-xl border border-success/25 bg-success/[0.06] px-3 py-2.5 text-sm text-success">
          Update berhasil disimpan.
        </div>
      ) : null}

      <form action={formAction} className="mt-4 space-y-3.5">
        <Field label="Status baru" htmlFor="referral-status" required>
          <Select id="referral-status" name="status" required defaultValue="">
            {availableStatuses.length === 0 ? <option value="">Tidak ada status berikutnya</option> : null}
            {availableStatuses.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Nama RS / klinik" htmlFor="referral-hospital" hint="Opsional">
          <Input id="referral-hospital" name="hospital_name" type="text" placeholder="Contoh: RS ABC" />
        </Field>
        <Field label="Diagnosis RS" htmlFor="referral-diagnosis" hint="Opsional">
          <Input id="referral-diagnosis" name="hospital_diagnosis" type="text" />
        </Field>
        <Field label="Catatan" htmlFor="referral-notes" hint="Opsional">
          <textarea
            id="referral-notes"
            name="follow_up_notes"
            rows={2}
            placeholder="Catatan tambahan..."
            className={textareaClass}
          />
        </Field>
        <Button
          type="submit"
          className="w-full"
          disabled={isPending || availableStatuses.length === 0}
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Plus className="size-4" />
          )}
          {isPending ? 'Menyimpan...' : 'Simpan update'}
        </Button>
      </form>
    </div>
  );
}
