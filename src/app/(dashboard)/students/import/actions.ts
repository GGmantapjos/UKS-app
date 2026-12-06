"use server";

import { commitImport } from "@/lib/import/server";
import type { ImportResult, ImportRowPayload } from "@/lib/import/normalize";

export async function commitStudentImport(
  rows: ImportRowPayload[],
  options: { updateExisting: boolean }
): Promise<ImportResult> {
  return commitImport("students", rows, options);
}
