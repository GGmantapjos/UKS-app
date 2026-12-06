import { HeartPulse, IdCard, Phone, UserRound } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Field, FormSection, Select, textareaClass } from "@/components/ui/form"

export function StudentFields({
  student,
  idPrefix = "student",
}: {
  student?: any
  idPrefix?: string
}) {
  return (
    <div className="space-y-8">
      <FormSection
        title="Identitas siswa"
        description="Data pokok untuk pencarian dan rekam medis UKS."
        icon={<UserRound className="size-4" />}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="NISN"
            htmlFor={`${idPrefix}-nisn`}
            required
            icon={<IdCard className="size-3.5" />}
          >
            <Input
              id={`${idPrefix}-nisn`}
              name="nisn"
              type="text"
              required
              defaultValue={student?.nisn}
              placeholder="Nomor Induk Siswa Nasional"
            />
          </Field>

          <Field label="Nama lengkap" htmlFor={`${idPrefix}-name`} required>
            <Input
              id={`${idPrefix}-name`}
              name="name"
              type="text"
              required
              defaultValue={student?.name}
              placeholder="Nama lengkap siswa"
            />
          </Field>

          <Field label="Kelas" htmlFor={`${idPrefix}-class`} required>
            <Input
              id={`${idPrefix}-class`}
              name="class"
              type="text"
              required
              defaultValue={student?.class}
              placeholder="Contoh: X.1"
            />
          </Field>

          <Field label="Jenis kelamin" htmlFor={`${idPrefix}-gender`} required>
            <Select id={`${idPrefix}-gender`} name="gender" required defaultValue={student?.gender || ""}>
              <option value="">Pilih jenis kelamin</option>
              <option value="L">Laki-laki</option>
              <option value="P">Perempuan</option>
            </Select>
          </Field>

          <Field label="Tanggal lahir" htmlFor={`${idPrefix}-dob`} required>
            <Input
              id={`${idPrefix}-dob`}
              name="date_of_birth"
              type="date"
              required
              defaultValue={student?.date_of_birth}
            />
          </Field>

          <Field label="Golongan darah" htmlFor={`${idPrefix}-blood`}>
            <Select
              id={`${idPrefix}-blood`}
              name="blood_type"
              defaultValue={student?.blood_type || ""}
            >
              <option value="">Pilih golongan darah</option>
              <option value="A">A</option>
              <option value="B">B</option>
              <option value="AB">AB</option>
              <option value="O">O</option>
            </Select>
          </Field>
        </div>
      </FormSection>

      <FormSection
        title="Informasi medis"
        description="Catatan penting yang perlu diketahui petugas UKS."
        icon={<HeartPulse className="size-4" />}
      >
        <div className="grid gap-4">
          <Field
            label="Alergi"
            htmlFor={`${idPrefix}-allergies`}
            hint="Kosongkan jika tidak ada."
          >
            <Input
              id={`${idPrefix}-allergies`}
              name="allergies"
              type="text"
              defaultValue={student?.allergies || ""}
              placeholder="Contoh: Kacang, dingin, seafood"
            />
          </Field>

          <Field label="Riwayat medis" htmlFor={`${idPrefix}-history`}>
            <textarea
              id={`${idPrefix}-history`}
              name="medical_history"
              rows={3}
              defaultValue={student?.medical_history || ""}
              placeholder="Contoh: Riwayat asma, pernah operasi usus buntu"
              className={textareaClass}
            />
          </Field>
        </div>
      </FormSection>

      <FormSection
        title="Kontak darurat"
        description="Nomor yang dihubungi bila terjadi kondisi darurat."
        icon={<Phone className="size-4" />}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="No. HP orang tua (WA)" htmlFor={`${idPrefix}-parent-phone`} required>
            <Input
              id={`${idPrefix}-parent-phone`}
              name="parent_phone"
              type="text"
              required
              defaultValue={student?.parent_phone || ""}
              placeholder="Contoh: 081234567890"
            />
          </Field>

          <Field label="Kontak alternatif" htmlFor={`${idPrefix}-emergency`}>
            <Input
              id={`${idPrefix}-emergency`}
              name="emergency_contact"
              type="text"
              defaultValue={student?.emergency_contact || ""}
              placeholder="Nama & nomor HP alternatif"
            />
          </Field>

          <Field label="Catatan tambahan" htmlFor={`${idPrefix}-notes`} className="sm:col-span-2">
            <textarea
              id={`${idPrefix}-notes`}
              name="notes"
              rows={2}
              defaultValue={student?.notes || ""}
              placeholder="Informasi penting lainnya mengenai siswa"
              className={textareaClass}
            />
          </Field>
        </div>
      </FormSection>
    </div>
  )
}
