import Link from "next/link";
import { ArrowLeft, FileSpreadsheet } from "lucide-react";

import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { medicineFields } from "@/lib/import/normalize";
import { PageHeader } from "@/components/ui/page-header";
import { buttonVariants } from "@/components/ui/button-styles";
import { ImportWizard } from "@/components/import/ImportWizard";
import { commitMedicineImport } from "./actions";

export const metadata = {
  title: "Impor Obat",
};

export default async function ImportMedicinesPage() {
  await requireRole("admin", "guru");

  const supabase = await createClient();
  const { data } = await supabase.from("medicines").select("name");

  const existingKeys = (data ?? [])
    .map((medicine) => String(medicine.name ?? "").trim())
    .filter(Boolean);

  return (
    <div>
      <PageHeader
        eyebrow="Inventaris"
        title="Impor obat dari Excel"
        description="Unggah daftar obat, petakan kolom, lalu periksa hasilnya sebelum menyimpan stok ke basis data."
        actions={
          <Link
            href="/medicines"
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
        kind="medicines"
        entityLabel="obat"
        fields={medicineFields}
        commit={commitMedicineImport}
        existingKeys={existingKeys}
        backHref="/medicines"
      />
    </div>
  );
}
