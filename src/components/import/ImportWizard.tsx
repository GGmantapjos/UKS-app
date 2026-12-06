"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  FileDown,
  FileSpreadsheet,
  Info,
  Loader2,
  RotateCcw,
  Save,
  UploadCloud,
  XCircle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-styles";
import { Select } from "@/components/ui/form";
import { SectionCard } from "@/components/ui/page-header";
import {
  buildParsedRows,
  canon,
  detectMapping,
  similarity,
  templateCsv,
  type FieldDef,
  type ImportResult,
  type ImportRowPayload,
  type ParsedRow,
} from "@/lib/import/normalize";

type Step = "upload" | "map" | "review" | "done";

type AnalyzedRow = ParsedRow & {
  isExisting: boolean;
};

type ImportWizardProps = {
  kind: "students" | "medicines";
  entityLabel: string;
  fields: FieldDef[];
  commit: (
    rows: ImportRowPayload[],
    options: { updateExisting: boolean }
  ) => Promise<ImportResult>;
  existingKeys: string[];
  backHref: string;
};

const PREVIEW_LIMIT = 25;

function formatCell(value: string | number | null) {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

function escapeCsv(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

function downloadCsv(filename: string, lines: string[]) {
  const blob = new Blob([`\ufeff${lines.join("\r\n")}`], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function StepBadge({ active, done, number, label }: {
  active: boolean;
  done: boolean;
  number: number;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={`grid size-6 place-items-center rounded-full text-[11px] font-semibold ${
          done
            ? "bg-success/15 text-success"
            : active
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground"
        }`}
      >
        {done ? <CheckCircle2 className="size-3.5" /> : number}
      </span>
      <span
        className={`text-xs font-medium ${
          active || done ? "text-foreground" : "text-muted-foreground"
        }`}
      >
        {label}
      </span>
    </div>
  );
}

export function ImportWizard({
  kind,
  entityLabel,
  fields,
  commit,
  existingKeys,
  backHref,
}: ImportWizardProps) {
  const [step, setStep] = useState<Step>("upload");
  const [fileName, setFileName] = useState("");
  const [headers, setHeaders] = useState<string[]>([]);
  const [dataRows, setDataRows] = useState<unknown[][]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [parseError, setParseError] = useState<string | null>(null);
  const [parsing, setParsing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [updateExisting, setUpdateExisting] = useState(false);
  const [committing, setCommitting] = useState(false);
  const [commitError, setCommitError] = useState<string | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);

  const existingSet = useMemo(() => {
    return new Set(
      existingKeys
        .map((key) => (kind === "students" ? String(key).trim() : canon(key)))
        .filter(Boolean)
    );
  }, [existingKeys, kind]);

  const parsed = useMemo(() => {
    if (!headers.length) return [];
    return buildParsedRows(fields, headers, dataRows, mapping);
  }, [fields, headers, dataRows, mapping]);

  const analyzed = useMemo<AnalyzedRow[]>(() => {
    const seen = new Map<string, number>();
    return parsed.map((row) => {
      const issues = [...row.issues];
      const warnings = [...row.warnings];
      let isExisting = false;

      if (kind === "students") {
        const nisn = String(row.values.nisn ?? "").trim();
        if (nisn) {
          if (seen.has(nisn)) {
            issues.push(`NISN duplikat dengan baris ${seen.get(nisn)}.`);
          } else {
            seen.set(nisn, row.rowNumber);
          }
          if (existingSet.has(nisn)) {
            isExisting = true;
            warnings.push("NISN sudah terdaftar di sistem.");
          }
        }
      } else {
        const name = String(row.values.name ?? "").trim();
        const normalized = canon(name);
        if (normalized) {
          if (seen.has(normalized)) {
            issues.push(`Nama obat duplikat dengan baris ${seen.get(normalized)}.`);
          } else {
            seen.set(normalized, row.rowNumber);
          }

          if (existingSet.has(normalized)) {
            isExisting = true;
            warnings.push("Nama sama dengan obat yang sudah ada.");
          } else {
            let best = { name: "", score: 0 };
            for (const candidate of existingKeys) {
              const score = similarity(name, candidate);
              if (score > best.score) best = { name: candidate, score };
            }
            if (best.score >= 0.86) {
              warnings.push(
                `Mirip dengan "${best.name}" (${Math.round(best.score * 100)}%) — periksa kemungkinan duplikat.`
              );
            }
          }
        }
      }

      return { ...row, issues, warnings, isExisting };
    });
  }, [parsed, kind, existingSet, existingKeys]);

  const readyRows = useMemo(
    () => analyzed.filter((row) => row.issues.length === 0),
    [analyzed]
  );
  const errorRows = useMemo(
    () => analyzed.filter((row) => row.issues.length > 0),
    [analyzed]
  );
  const warningRows = useMemo(
    () => readyRows.filter((row) => row.warnings.length > 0),
    [readyRows]
  );

  const mappedFields = fields.filter((field) => mapping[field.key]);
  const missingRequired = fields.filter(
    (field) => field.required && !mapping[field.key]
  );

  const handleFile = async (file: File | null | undefined) => {
    if (!file) return;
    setParseError(null);
    setResult(null);
    setCommitError(null);
    setParsing(true);

    try {
      if (file.size > 5 * 1024 * 1024) {
        throw new Error("Ukuran file maksimal 5 MB.");
      }

      const XLSX = await import("xlsx");
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array", cellDates: true });
      const sheetName = workbook.SheetNames[0];
      const sheet = sheetName ? workbook.Sheets[sheetName] : null;
      if (!sheet) throw new Error("File tidak memiliki lembar kerja.");

      const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
        header: 1,
        raw: true,
        defval: null,
        blankrows: false,
      });

      const cleaned = matrix.filter(
        (row) =>
          Array.isArray(row) &&
          row.some(
            (cell) => cell !== null && cell !== undefined && String(cell).trim() !== ""
          )
      );

      if (cleaned.length < 2) {
        throw new Error("File harus berisi baris judul dan minimal satu baris data.");
      }

      const rawHeaders = (cleaned[0] as unknown[]).map((header, index) => {
        const text = header === null || header === undefined ? "" : String(header).trim();
        return text || `Kolom ${index + 1}`;
      });

      const counts = new Map<string, number>();
      const uniqueHeaders = rawHeaders.map((header) => {
        const count = counts.get(header) ?? 0;
        counts.set(header, count + 1);
        return count === 0 ? header : `${header} (${count + 1})`;
      });

      const rows = cleaned.slice(1).map((row) =>
        uniqueHeaders.map((_, index) => (row as unknown[])[index] ?? null)
      );

      setFileName(file.name);
      setHeaders(uniqueHeaders);
      setDataRows(rows);
      setMapping(detectMapping(uniqueHeaders, fields));
      setStep("map");
    } catch (error: any) {
      setParseError(error?.message || "Gagal membaca file.");
    } finally {
      setParsing(false);
    }
  };

  const resetAll = () => {
    setStep("upload");
    setFileName("");
    setHeaders([]);
    setDataRows([]);
    setMapping({});
    setParseError(null);
    setResult(null);
    setCommitError(null);
  };

  const handleCommit = async () => {
    if (readyRows.length === 0) return;
    setCommitting(true);
    setCommitError(null);

    try {
      const response = await commit(
        readyRows.map((row) => ({ rowNumber: row.rowNumber, values: row.values })),
        { updateExisting }
      );
      setResult(response);
      setStep("done");
    } catch (error: any) {
      setCommitError(error?.message || "Gagal menyimpan data.");
    } finally {
      setCommitting(false);
    }
  };

  const downloadErrorReport = () => {
    const lines = ["Baris,Status,Pesan"];
    for (const row of analyzed) {
      for (const issue of row.issues) {
        lines.push(`${row.rowNumber},Error,${escapeCsv(issue)}`);
      }
      for (const warning of row.warnings) {
        lines.push(`${row.rowNumber},Peringatan,${escapeCsv(warning)}`);
      }
    }
    for (const error of result?.errors ?? []) {
      lines.push(`${error.rowNumber || "-"},Server,${escapeCsv(error.message)}`);
    }
    downloadCsv(`laporan-impor-${kind}.csv`, lines);
  };

  const downloadTemplate = () => {
    downloadCsv(`template-impor-${kind}.csv`, templateCsv(fields).trim().split("\n"));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <StepBadge active={step === "upload"} done={step !== "upload"} number={1} label="Unggah" />
        <StepBadge
          active={step === "map"}
          done={step === "review" || step === "done"}
          number={2}
          label="Petakan kolom"
        />
        <StepBadge
          active={step === "review"}
          done={step === "done"}
          number={3}
          label="Pratinjau & simpan"
        />
        {step !== "upload" ? (
          <button
            type="button"
            onClick={resetAll}
            className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="size-3.5" />
            Mulai ulang
          </button>
        ) : null}
      </div>

      {parseError ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-destructive/25 bg-destructive/[0.06] px-3 py-2.5 text-sm text-destructive"
        >
          <XCircle className="mt-0.5 size-4 shrink-0" />
          <span>{parseError}</span>
        </div>
      ) : null}

      {step === "upload" ? (
        <SectionCard
          title={`Unggah file ${entityLabel}`}
          description="Format .xlsx, .xls, atau .csv. Baris pertama harus berisi judul kolom."
        >
          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              handleFile(event.dataTransfer.files?.[0]);
            }}
            className={`flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-14 text-center transition-colors ${
              dragging ? "border-primary bg-primary/[0.04]" : "border-border bg-muted/20"
            }`}
          >
            <span className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
              {parsing ? (
                <Loader2 className="size-6 animate-spin" />
              ) : (
                <UploadCloud className="size-6" />
              )}
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">
                {parsing ? "Membaca file..." : "Tarik file ke sini, atau pilih dari perangkat"}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Maksimal 5 MB &middot; hanya lembar pertama yang dibaca
              </p>
            </div>
            <label className={buttonVariants({ variant: "outline" })}>
              <FileSpreadsheet className="size-4" />
              Pilih file
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                className="sr-only"
                disabled={parsing}
                onChange={(event) => {
                  handleFile(event.target.files?.[0]);
                  event.currentTarget.value = "";
                }}
              />
            </label>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/20 px-4 py-3">
            <div className="flex items-start gap-2 text-xs text-muted-foreground">
              <Info className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>
                Belum punya format? Unduh template berisi judul kolom yang dikenali sistem.
              </span>
            </div>
            <Button type="button" variant="ghost" size="sm" onClick={downloadTemplate}>
              <Download className="size-4" />
              Unduh template CSV
            </Button>
          </div>
        </SectionCard>
      ) : null}

      {step === "map" ? (
        <SectionCard
          title="Petakan kolom"
          description={`${fileName} · ${dataRows.length} baris data terdeteksi.`}
          actions={
            <Button type="button" variant="ghost" size="sm" onClick={resetAll}>
              <RotateCcw className="size-3.5" />
              Ganti file
            </Button>
          }
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {fields.map((field) => {
              const header = mapping[field.key] || "";
              const columnIndex = header ? headers.indexOf(header) : -1;
              const sample = columnIndex >= 0 ? dataRows[0]?.[columnIndex] : null;
              return (
                <div key={field.key} className="space-y-1.5">
                  <label
                    htmlFor={`map-${field.key}`}
                    className="flex items-center gap-1 text-sm font-medium text-foreground"
                  >
                    {field.label}
                    {field.required ? (
                      <span className="text-destructive" aria-hidden>
                        *
                      </span>
                    ) : (
                      <span className="text-[10px] font-normal text-muted-foreground">
                        opsional
                      </span>
                    )}
                  </label>
                  <Select
                    id={`map-${field.key}`}
                    value={header}
                    onChange={(event) =>
                      setMapping((current) => ({
                        ...current,
                        [field.key]: event.target.value,
                      }))
                    }
                    className="bg-card"
                  >
                    <option value="">Tidak diimpor</option>
                    {headers.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </Select>
                  <p className="truncate text-[11px] text-muted-foreground">
                    Contoh: {formatCell(sample as string | number | null)}
                  </p>
                </div>
              );
            })}
          </div>

          {missingRequired.length > 0 ? (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-warning/30 bg-warning/[0.06] px-3 py-2.5 text-sm text-warning-foreground dark:text-warning">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <span>
                Kolom wajib belum dipetakan:{" "}
                <strong>{missingRequired.map((field) => field.label).join(", ")}</strong>
              </span>
            </div>
          ) : null}

          <div className="mt-5 flex items-center justify-end gap-2 border-t border-border/70 pt-4">
            <Button type="button" variant="outline" onClick={resetAll}>
              <ArrowLeft className="size-4" />
              Kembali
            </Button>
            <Button
              type="button"
              disabled={missingRequired.length > 0}
              onClick={() => setStep("review")}
            >
              Pratinjau data
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </SectionCard>
      ) : null}

      {step === "review" ? (
        <>
          <div className="stagger grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="surface p-4">
              <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                Total baris
              </p>
              <p className="num mt-1 text-2xl font-semibold text-foreground">{analyzed.length}</p>
            </div>
            <div className="surface p-4">
              <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                Siap disimpan
              </p>
              <p className="num mt-1 text-2xl font-semibold text-success">{readyRows.length}</p>
            </div>
            <div className="surface p-4">
              <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                Perlu diperiksa
              </p>
              <p className="num mt-1 text-2xl font-semibold text-warning-foreground dark:text-warning">
                {warningRows.length}
              </p>
            </div>
            <div className="surface p-4">
              <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                Error
              </p>
              <p className="num mt-1 text-2xl font-semibold text-destructive">
                {errorRows.length}
              </p>
            </div>
          </div>

          <SectionCard
            title="Pratinjau"
            description={`Menampilkan ${Math.min(PREVIEW_LIMIT, analyzed.length)} dari ${analyzed.length} baris. Baris error tidak akan disimpan.`}
            actions={
              <Button type="button" variant="ghost" size="sm" onClick={downloadErrorReport}>
                <FileDown className="size-3.5" />
                Laporan error
              </Button>
            }
            bodyClassName="p-0"
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border/70 bg-muted/40 text-[11px] tracking-[0.06em] text-muted-foreground uppercase">
                    <th className="px-3 py-2.5 text-left font-semibold">Baris</th>
                    <th className="px-3 py-2.5 text-left font-semibold">Status</th>
                    {mappedFields.map((field) => (
                      <th key={field.key} className="px-3 py-2.5 text-left font-semibold">
                        {field.label}
                      </th>
                    ))}
                    <th className="w-[240px] min-w-[200px] px-3 py-2.5 text-left font-semibold">
                      Validasi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {analyzed.length === 0 ? (
                    <tr>
                      <td colSpan={mappedFields.length + 3} className="px-4 py-10 text-center text-sm text-muted-foreground">
                        Tidak ada baris data.
                      </td>
                    </tr>
                  ) : (
                    analyzed.slice(0, PREVIEW_LIMIT).map((row) => (
                      <tr
                        key={row.rowNumber}
                        className="border-b border-border/50 last:border-0 hover:bg-primary/[0.025]"
                      >
                        <td className="num px-3 py-2.5 text-xs text-muted-foreground">
                          {row.rowNumber}
                        </td>
                        <td className="px-3 py-2.5">
                          {row.issues.length > 0 ? (
                            <Badge variant="destructive">Error</Badge>
                          ) : row.warnings.length > 0 ? (
                            <Badge variant="warning">Periksa</Badge>
                          ) : (
                            <Badge variant="success">Siap</Badge>
                          )}
                        </td>
                        {mappedFields.map((field) => (
                          <td key={field.key} className="max-w-[220px] truncate px-3 py-2.5 text-foreground">
                            {formatCell(row.values[field.key])}
                          </td>
                        ))}
                        <td className="px-3 py-2.5 text-xs text-muted-foreground">
                          {[...row.issues, ...row.warnings].length > 0 ? (
                            <ul className="space-y-0.5">
                              {row.issues.map((issue, index) => (
                                <li key={`issue-${index}`} className="text-destructive">
                                  {issue}
                                </li>
                              ))}
                              {row.warnings.map((warning, index) => (
                                <li key={`warning-${index}`}>{warning}</li>
                              ))}
                            </ul>
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </SectionCard>

          <SectionCard title="Opsi penyimpanan">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={updateExisting}
                onChange={(event) => setUpdateExisting(event.target.checked)}
                className="mt-0.5 size-4 rounded border-input accent-[var(--primary)]"
              />
              <span>
                <span className="block text-sm font-medium text-foreground">
                  Perbarui data yang sudah ada
                </span>
                <span className="block text-xs text-muted-foreground">
                  {kind === "students"
                    ? "Siswa dengan NISN yang sama akan diperbarui. Bila tidak dicentang, baris tersebut dilewati."
                    : "Obat dengan nama yang sama akan ditimpa stok, batas minimum, kedaluwarsa, dan deskripsinya. Bila tidak dicentang, baris tersebut dilewati."}
                </span>
              </span>
            </label>

            {commitError ? (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-xl border border-destructive/25 bg-destructive/[0.06] px-3 py-2.5 text-sm text-destructive"
              >
                <XCircle className="mt-0.5 size-4 shrink-0" />
                <span>{commitError}</span>
              </div>
            ) : null}

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-border/70 pt-4">
              <Button type="button" variant="outline" onClick={() => setStep("map")}>
                <ArrowLeft className="size-4" />
                Kembali ke pemetaan
              </Button>
              <Button
                type="button"
                disabled={committing || readyRows.length === 0}
                onClick={handleCommit}
              >
                {committing ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Save className="size-4" />
                )}
                {committing
                  ? "Menyimpan..."
                  : `Simpan ${readyRows.length} ${entityLabel}`}
              </Button>
            </div>
          </SectionCard>
        </>
      ) : null}

      {step === "done" && result ? (
        <SectionCard
          title="Impor selesai"
          description="Ringkasan hasil penyimpanan ke basis data."
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-success/25 bg-success/[0.06] p-4">
              <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                Ditambahkan
              </p>
              <p className="num mt-1 text-2xl font-semibold text-success">{result.inserted}</p>
            </div>
            <div className="rounded-xl border border-info/25 bg-info/[0.06] p-4">
              <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                Diperbarui
              </p>
              <p className="num mt-1 text-2xl font-semibold text-info">{result.updated}</p>
            </div>
            <div className="rounded-xl border border-border/70 bg-muted/30 p-4">
              <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                Dilewati
              </p>
              <p className="num mt-1 text-2xl font-semibold text-muted-foreground">
                {result.skipped}
              </p>
            </div>
            <div className="rounded-xl border border-destructive/25 bg-destructive/[0.06] p-4">
              <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                Tidak disimpan
              </p>
              <p className="num mt-1 text-2xl font-semibold text-destructive">
                {result.errors.length + errorRows.length}
              </p>
            </div>
          </div>

          {result.errors.length + errorRows.length > 0 ? (
            <div className="mt-4 rounded-xl border border-destructive/25 bg-destructive/[0.04] p-4">
              <p className="flex items-center gap-2 text-sm font-medium text-destructive">
                <AlertTriangle className="size-4" />
                Sebagian baris tidak disimpan
              </p>
              <ul className="mt-2 max-h-48 space-y-1 overflow-y-auto text-xs text-muted-foreground">
                {errorRows.slice(0, 50).map((row) => (
                  <li key={`rejected-${row.rowNumber}`}>
                    Baris {row.rowNumber}: {row.issues.join(" ")}
                  </li>
                ))}
                {result.errors
                  .slice(0, Math.max(0, 50 - errorRows.length))
                  .map((error, index) => (
                    <li key={`server-${index}`}>
                      Baris {error.rowNumber || "-"}: {error.message}
                    </li>
                  ))}
              </ul>
              {result.errors.length + errorRows.length > 50 ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  +{result.errors.length + errorRows.length - 50} masalah lainnya — unduh laporan
                  untuk daftar lengkap.
                </p>
              ) : null}
            </div>
          ) : (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-success/25 bg-success/[0.06] px-3 py-2.5 text-sm text-success">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
              <span>Semua baris berhasil diproses tanpa error.</span>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-border/70 pt-4">
            <Button type="button" variant="outline" onClick={downloadErrorReport}>
              <FileDown className="size-4" />
              Unduh laporan
            </Button>
            <Button type="button" variant="outline" onClick={resetAll}>
              <UploadCloud className="size-4" />
              Impor file lain
            </Button>
            <Link href={backHref} className={buttonVariants()}>
              Selesai
            </Link>
          </div>
        </SectionCard>
      ) : null}
    </div>
  );
}
