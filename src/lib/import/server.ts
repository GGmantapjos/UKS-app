import { revalidatePath } from "next/cache";

import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  medicineFields,
  normalizeValue,
  studentFields,
  type FieldDef,
  type ImportResult,
  type ImportRowPayload,
  type ParsedValues,
} from "./normalize";

export type ImportKind = "students" | "medicines";

const MAX_ROWS = 5000;
const INSERT_CHUNK = 100;
const LOOKUP_CHUNK = 150;
const UPDATE_CONCURRENCY = 8;

type PreparedRow = {
  rowNumber: number;
  values: ParsedValues;
  issues: string[];
};

type RowData = { rowNumber: number; data: Record<string, unknown> };

function emptyResult(): ImportResult {
  return { inserted: 0, updated: 0, skipped: 0, errors: [] };
}

/**
 * Server-side re-validation.
 * The client already normalizes, but nothing from the browser is trusted:
 * every value is normalized again and required fields are re-checked here.
 */
function prepareRows(
  fields: FieldDef[],
  rows: ImportRowPayload[]
): { prepared: PreparedRow[]; errors: ImportResult["errors"] } {
  const errors: ImportResult["errors"] = [];

  const prepared = rows.map((row, index) => {
    const values: ParsedValues = {};
    const issues: string[] = [];
    const source =
      row && typeof row.values === "object" && row.values !== null ? row.values : {};

    for (const field of fields) {
      const normalized = normalizeValue(field.type, (source as ParsedValues)[field.key]);
      values[field.key] = normalized.value;

      if (field.required && (normalized.value === null || normalized.value === "")) {
        issues.push(`${field.label} wajib diisi.`);
      }
    }

    const rawNumber = Number(row?.rowNumber);
    const rowNumber = Number.isFinite(rawNumber) && rawNumber > 0
      ? Math.trunc(rawNumber)
      : index + 2;

    return { rowNumber, values, issues };
  });

  return { prepared, errors };
}

async function bulkInsert(
  supabase: Awaited<ReturnType<typeof createClient>>,
  table: "students" | "medicines",
  items: RowData[],
  result: ImportResult
): Promise<number> {
  let inserted = 0;

  for (let offset = 0; offset < items.length; offset += INSERT_CHUNK) {
    const chunk = items.slice(offset, offset + INSERT_CHUNK);
    const { error } = await supabase.from(table).insert(chunk.map((item) => item.data));

    if (!error) {
      inserted += chunk.length;
      continue;
    }

    // A chunk failure hides which row is at fault — retry individually so the
    // admin gets a precise error report instead of losing the whole batch.
    for (const item of chunk) {
      const { error: rowError } = await supabase.from(table).insert(item.data);
      if (rowError) {
        result.errors.push({ rowNumber: item.rowNumber, message: rowError.message });
      } else {
        inserted += 1;
      }
    }
  }

  return inserted;
}

async function updateRows(
  supabase: Awaited<ReturnType<typeof createClient>>,
  table: "students" | "medicines",
  items: RowData[],
  result: ImportResult
): Promise<number> {
  let updated = 0;

  for (let offset = 0; offset < items.length; offset += UPDATE_CONCURRENCY) {
    const slice = items.slice(offset, offset + UPDATE_CONCURRENCY);
    const outcomes = await Promise.all(
      slice.map(async (item) => {
        const { id, ...payload } = item.data;
        const { data, error } = await supabase
          .from(table)
          .update(payload)
          .eq("id", id as string)
          .select("id");
        return { item, error, changed: Array.isArray(data) ? data.length : 0 };
      })
    );

    for (const outcome of outcomes) {
      if (outcome.error) {
        result.errors.push({
          rowNumber: outcome.item.rowNumber,
          message: outcome.error.message,
        });
      } else if (outcome.changed === 0) {
        result.errors.push({
          rowNumber: outcome.item.rowNumber,
          message: "Data lama tidak ditemukan saat menyimpan pembaruan.",
        });
      } else {
        updated += 1;
      }
    }
  }

  return updated;
}

async function commitStudents(
  supabase: Awaited<ReturnType<typeof createClient>>,
  rows: ImportRowPayload[],
  updateExisting: boolean,
  result: ImportResult
) {
  const { prepared } = prepareRows(studentFields, rows);

  const seen = new Map<string, number>();
  const valid: PreparedRow[] = [];

  for (const row of prepared) {
    if (row.issues.length > 0) {
      result.errors.push({ rowNumber: row.rowNumber, message: row.issues.join(" ") });
      continue;
    }

    const nisn = String(row.values.nisn ?? "");
    if (seen.has(nisn)) {
      result.errors.push({
        rowNumber: row.rowNumber,
        message: `NISN ${nisn} duplikat dengan baris ${seen.get(nisn)}.`,
      });
      continue;
    }

    seen.set(nisn, row.rowNumber);
    valid.push(row);
  }

  if (valid.length === 0) return;

  const existing = new Map<string, string>();
  const nisnList = valid.map((row) => String(row.values.nisn));

  for (let offset = 0; offset < nisnList.length; offset += LOOKUP_CHUNK) {
    const slice = nisnList.slice(offset, offset + LOOKUP_CHUNK);
    const { data, error } = await supabase
      .from("students")
      .select("id, nisn")
      .in("nisn", slice);

    if (error) {
      result.errors.push({
        rowNumber: 0,
        message: `Gagal memeriksa data siswa lama: ${error.message}`,
      });
      return;
    }

    for (const student of data ?? []) {
      existing.set(String(student.nisn), String(student.id));
    }
  }

  const toInsert: RowData[] = [];
  const toUpdate: RowData[] = [];

  for (const row of valid) {
    const nisn = String(row.values.nisn);
    const id = existing.get(nisn);

    if (!id) {
      toInsert.push({ rowNumber: row.rowNumber, data: { ...row.values } });
      continue;
    }

    if (!updateExisting) {
      result.skipped += 1;
      continue;
    }

    const { nisn: _nisn, ...updatable } = row.values;
    toUpdate.push({ rowNumber: row.rowNumber, data: { id, ...updatable } });
  }

  result.inserted += await bulkInsert(supabase, "students", toInsert, result);
  result.updated += await updateRows(supabase, "students", toUpdate, result);
}

function canonicalName(value: unknown): string {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

async function commitMedicines(
  supabase: Awaited<ReturnType<typeof createClient>>,
  rows: ImportRowPayload[],
  updateExisting: boolean,
  result: ImportResult
) {
  const { prepared } = prepareRows(medicineFields, rows);

  const seen = new Map<string, number>();
  const valid: PreparedRow[] = [];

  for (const row of prepared) {
    if (row.issues.length > 0) {
      result.errors.push({ rowNumber: row.rowNumber, message: row.issues.join(" ") });
      continue;
    }

    const key = canonicalName(row.values.name);
    if (!key) {
      result.errors.push({ rowNumber: row.rowNumber, message: "Nama obat tidak valid." });
      continue;
    }

    if (seen.has(key)) {
      result.errors.push({
        rowNumber: row.rowNumber,
        message: `Nama obat duplikat dengan baris ${seen.get(key)}.`,
      });
      continue;
    }

    seen.set(key, row.rowNumber);
    valid.push(row);
  }

  if (valid.length === 0) return;

  const { data: existingMedicines, error: lookupError } = await supabase
    .from("medicines")
    .select("id, name");

  if (lookupError) {
    result.errors.push({
      rowNumber: 0,
      message: `Gagal memeriksa data obat lama: ${lookupError.message}`,
    });
    return;
  }

  const existing = new Map<string, string>();
  for (const medicine of existingMedicines ?? []) {
    existing.set(canonicalName(medicine.name), String(medicine.id));
  }

  const toInsert: RowData[] = [];
  const toUpdate: RowData[] = [];

  for (const row of valid) {
    const id = existing.get(canonicalName(row.values.name));

    if (!id) {
      toInsert.push({ rowNumber: row.rowNumber, data: { ...row.values } });
      continue;
    }

    if (!updateExisting) {
      result.skipped += 1;
      continue;
    }

    toUpdate.push({ rowNumber: row.rowNumber, data: { id, ...row.values } });
  }

  result.inserted += await bulkInsert(supabase, "medicines", toInsert, result);
  result.updated += await updateRows(supabase, "medicines", toUpdate, result);
}

/**
 * Commits a reviewed import batch for the signed-in admin/guru.
 * Returns per-row counts and errors so the wizard can report precisely.
 */
export async function commitImport(
  kind: ImportKind,
  rows: ImportRowPayload[],
  options: { updateExisting?: boolean } = {}
): Promise<ImportResult> {
  await requireRole("admin", "guru");

  const result = emptyResult();

  if (!Array.isArray(rows) || rows.length === 0) {
    result.errors.push({ rowNumber: 0, message: "Tidak ada baris untuk disimpan." });
    return result;
  }

  if (rows.length > MAX_ROWS) {
    result.errors.push({
      rowNumber: 0,
      message: `Maksimal ${MAX_ROWS} baris per impor. Pecah file menjadi beberapa bagian.`,
    });
    return result;
  }

  const supabase = await createClient();
  const updateExisting = options.updateExisting === true;

  try {
    if (kind === "students") {
      await commitStudents(supabase, rows, updateExisting, result);
    } else {
      await commitMedicines(supabase, rows, updateExisting, result);
    }
  } catch (error) {
    result.errors.push({
      rowNumber: 0,
      message:
        error instanceof Error
          ? `Impor terhenti: ${error.message}`
          : "Impor terhenti karena kesalahan tak terduga.",
    });
  }

  if (result.inserted > 0 || result.updated > 0) {
    revalidatePath("/students");
    revalidatePath("/medicines");
    revalidatePath("/dashboard");
  }

  return result;
}
