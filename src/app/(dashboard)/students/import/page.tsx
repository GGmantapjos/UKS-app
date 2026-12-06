import Link from "next/link";
import { ArrowLeft, FileSpreadsheet } from "lucide-react";

import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { studentFields } from "@/lib/import/normalize";
import { PageHeader } from "@/components/ui/page-header";
import { buttonVariants } from "@/components/ui/button-styles";
import { ImportWizard } from "@/components/import/ImportWizard";
import { commitStudentImport } from "./actions";

export const metadata = {
  title: "Impor Siswa",
};

export default async function ImportStudentsPage() {
  await requireRole("admin", "guru");

  const supabase = await createClient();
  const { data } = await supabase.from("students").select("nisn");

  const existingKeys = (data ?? [])
    .map((student) => String(student.nisn ?? "").trim())
    .filter(Boolean);

  return (
    <div>
      <PageHeader
        eyebrow="Data master"
        title="Impor siswa dari Excel"
        description="Unggah daftar siswa, petakan kolom, lalu periksa hasilnya sebelum disimpan ke basis data."
        actions={
          <Link
            href="/students"
            className={buttonVariants({ variant: "outline" })}
          >
            <ArrowLeft className="size-4" />
            Kembali ke daftar
          </Link>
        }
      />

      <div className="mb-4 flex items-start gap-2 rounded-xl border border-primary/20 bg-primary/[0.04] px-4 py-3 text-xs text-muted-foreground">
        <FileSpreadsheet className="mt-0.5 size-4 shrink-0 text-primary" />
        <span>
          Format didukung: <strong className="font-medium text-foreground">.xlsx</strong>,{" "}
          <strong className="font-medium text-foreground">.xls</strong>, dan{" "}
          <strong className="font-medium text-foreground">.csv</strong>. Hanya lembar pertama
          yang dibaca. Baris pertama harus berisi judul kolom.
        </span>
      </div>

      <ImportWizard
        kind="students"
        entityLabel="siswa"
        fields={studentFields}
        commit={commitStudentImport}
        existingKeys={existingKeys}
        backHref="/students"
      />
    </div>
  );
}
