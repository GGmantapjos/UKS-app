/**
 * Deterministic import helpers shared by the client wizard and server actions.
 * No AI: header aliases + explicit normalization rules only.
 */

export type FieldType = "text" | "nisn" | "int" | "date" | "gender" | "blood" | "phone";

export type FieldDef = {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  aliases: string[];
  hint?: string;
};

export type ParsedValues = Record<string, string | number | null>;

export type ParsedRow = {
  rowNumber: number;
  values: ParsedValues;
  issues: string[];
  warnings: string[];
};

export type ImportRowPayload = { rowNumber: number; values: ParsedValues };

export type ImportResult = {
  inserted: number;
  updated: number;
  skipped: number;
  errors: { rowNumber: number; message: string }[];
};

export const studentFields: FieldDef[] = [
  {
    key: "nisn",
    label: "NISN",
    type: "nisn",
    required: true,
    aliases: ["nisn", "nomor induk siswa nasional", "nomor induk", "induk siswa"],
  },
  {
    key: "name",
    label: "Nama lengkap",
    type: "text",
    required: true,
    aliases: ["nama lengkap", "nama siswa", "nama", "name"],
  },
  {
    key: "class",
    label: "Kelas",
    type: "text",
    required: true,
    aliases: ["kelas", "class", "rombel", "tingkat"],
  },
  {
    key: "gender",
    label: "Jenis kelamin",
    type: "gender",
    required: true,
    aliases: ["jenis kelamin", "gender", "jk", "sex"],
  },
  {
    key: "date_of_birth",
    label: "Tanggal lahir",
    type: "date",
    required: true,
    aliases: ["tanggal lahir", "tgl lahir", "ttl", "date of birth", "dob", "birth date"],
  },
  {
    key: "blood_type",
    label: "Golongan darah",
    type: "blood",
    aliases: ["golongan darah", "gol darah", "blood type", "blood"],
  },
  {
    key: "allergies",
    label: "Alergi",
    type: "text",
    aliases: ["alergi", "allergy", "allergies"],
  },
  {
    key: "medical_history",
    label: "Riwayat medis",
    type: "text",
    aliases: ["riwayat medis", "riwayat penyakit", "medical history", "penyakit"],
  },
  {
    key: "parent_phone",
    label: "No. HP orang tua",
    type: "phone",
    aliases: [
      "no hp orang tua",
      "hp orang tua",
      "telepon orang tua",
      "parent phone",
      "wa orang tua",
      "kontak orang tua",
    ],
  },
  {
    key: "emergency_contact",
    label: "Kontak alternatif",
    type: "phone",
    aliases: ["kontak alternatif", "kontak darurat", "emergency contact", "telepon darurat"],
  },
  {
    key: "notes",
    label: "Catatan",
    type: "text",
    aliases: ["catatan", "notes", "keterangan"],
  },
];

export const medicineFields: FieldDef[] = [
  {
    key: "name",
    label: "Nama obat",
    type: "text",
    required: true,
    aliases: ["nama obat", "nama", "name", "obat"],
  },
  {
    key: "category",
    label: "Kategori",
    type: "text",
    required: true,
    aliases: ["kategori", "category", "golongan", "jenis"],
  },
  {
    key: "unit",
    label: "Satuan",
    type: "text",
    required: true,
    aliases: ["satuan", "unit", "kemasan"],
  },
  {
    key: "stock",
    label: "Stok",
    type: "int",
    required: true,
    aliases: ["stok", "stok awal", "jumlah", "stock", "quantity"],
  },
  {
    key: "min_threshold",
    label: "Batas minimum",
    type: "int",
    required: true,
    aliases: ["batas minimum", "min stok", "minimum", "min threshold", "batas"],
  },
  {
    key: "expiry_date",
    label: "Tanggal kedaluwarsa",
    type: "date",
    aliases: ["tanggal kedaluwarsa", "kedaluwarsa", "kedaluarsa", "expired", "expiry", "exp date"],
  },
  {
    key: "description",
    label: "Deskripsi",
    type: "text",
    aliases: ["deskripsi", "keterangan", "catatan", "description", "notes"],
  },
];

export const monthNumbers: Record<string, number> = {
  jan: 1,
  januari: 1,
  january: 1,
  feb: 2,
  februari: 2,
  february: 2,
  mar: 3,
  maret: 3,
  march: 3,
  apr: 4,
  april: 4,
  mei: 5,
  may: 5,
  jun: 6,
  juni: 6,
  june: 6,
  jul: 7,
  juli: 7,
  july: 7,
  agu: 8,
  agt: 8,
  agustus: 8,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  okt: 10,
  oktober: 10,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  des: 12,
  desember: 12,
  dec: 12,
  december: 12,
};

export function canon(value: unknown): string {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function cleanText(raw: unknown): string {
  if (raw === null || raw === undefined) return "";
  if (raw instanceof Date) return raw.toISOString();
  return String(raw).replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function toIso(year: number, month: number, day: number): string | null {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return null;
  if (year < 1900 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

function fromExcelSerial(serial: number): string | null {
  if (!Number.isFinite(serial) || serial < 1 || serial > 90000) return null;
  const ms = Math.round((serial - 25569) * 86400 * 1000);
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) return null;
  return toIso(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
}

function parseDate(raw: unknown): { value: string | null; warning?: string } {
  if (raw === null || raw === undefined || raw === "") return { value: null };

  if (raw instanceof Date) {
    if (Number.isNaN(raw.getTime())) return { value: null, warning: "Tanggal tidak valid." };
    return { value: toIso(raw.getFullYear(), raw.getMonth() + 1, raw.getDate()) ?? null };
  }

  if (typeof raw === "number") {
    const iso = fromExcelSerial(raw);
    return iso ? { value: iso } : { value: null, warning: "Format tanggal tidak dikenali." };
  }

  const text = cleanText(raw);
  if (!text) return { value: null };

  // ISO / yyyy-mm-dd (optionally with time)
  const isoMatch = text.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (isoMatch) {
    const iso = toIso(Number(isoMatch[1]), Number(isoMatch[2]), Number(isoMatch[3]));
    if (iso) return { value: iso };
  }

  // dd/mm/yyyy, dd-mm-yyyy, dd.mm.yy (Indonesian order, with US fallback)
  const numeric = text.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})$/);
  if (numeric) {
    let day = Number(numeric[1]);
    let month = Number(numeric[2]);
    let year = Number(numeric[3]);
    if (year < 100) year += year < 70 ? 2000 : 1900;
    if (month > 12 && day <= 12) {
      const swap = day;
      day = month;
      month = swap;
    }
    const iso = toIso(year, month, day);
    return iso ? { value: iso } : { value: null, warning: "Tanggal di luar rentang wajar." };
  }

  // 27 September 2009 / 27 Sep 2009
  const dayFirst = text.match(/^(\d{1,2})[\s-]+([A-Za-z.]+)[\s-]+(\d{4})$/);
  if (dayFirst) {
    const month = monthNumbers[dayFirst[2].toLowerCase().replace(/\./g, "")];
    if (month) {
      const iso = toIso(Number(dayFirst[3]), month, Number(dayFirst[1]));
      if (iso) return { value: iso };
    }
  }

  // September 27, 2009
  const monthFirst = text.match(/^([A-Za-z.]+)[\s-]+(\d{1,2}),?[\s-]+(\d{4})$/);
  if (monthFirst) {
    const month = monthNumbers[monthFirst[1].toLowerCase().replace(/\./g, "")];
    if (month) {
      const iso = toIso(Number(monthFirst[3]), month, Number(monthFirst[2]));
      if (iso) return { value: iso };
    }
  }

  const fallback = new Date(text);
  if (!Number.isNaN(fallback.getTime())) {
    return {
      value: toIso(fallback.getFullYear(), fallback.getMonth() + 1, fallback.getDate()) ?? null,
    };
  }

  return { value: null, warning: "Format tanggal tidak dikenali." };
}

function parseGender(raw: unknown): { value: string | null; warning?: string } {
  const text = canon(raw);
  if (!text) return { value: null };
  if (["l", "lk", "laki laki", "lelaki", "male", "m", "pria"].includes(text)) {
    return { value: "L" };
  }
  if (["p", "pr", "perempuan", "wanita", "female", "f"].includes(text)) {
    return { value: "P" };
  }
  return { value: null, warning: "Jenis kelamin tidak dikenali (gunakan L/P)." };
}

function parseBlood(raw: unknown): { value: string | null; warning?: string } {
  const text = canon(raw).replace(/\s+/g, "").toUpperCase();
  if (!text || text === "-" || text === "tidak tahu" || text === "belum tahu") {
    return { value: null };
  }
  const base = text.replace(/[+-]$/, "");
  if (["A", "B", "AB", "O"].includes(base)) return { value: base };
  return { value: null, warning: "Golongan darah tidak dikenali." };
}

function parseNisn(raw: unknown): { value: string | null; warning?: string } {
  if (raw === null || raw === undefined || raw === "") return { value: null };

  if (typeof raw === "number" && Number.isFinite(raw)) {
    const plain = String(Math.trunc(raw));
    if (/^\d{1,10}$/.test(plain)) {
      const padded = plain.padStart(10, "0");
      return {
        value: padded,
        warning: "NISN tersimpan sebagai angka; nol di depan dilengkapi otomatis.",
      };
    }
  }

  const text = cleanText(raw).replace(/\.0$/, "").replace(/[\s-]/g, "");
  if (!text) return { value: null };
  if (!/^\d+$/.test(text)) {
    return { value: null, warning: "NISN hanya boleh berisi angka." };
  }
  if (text.length !== 10) {
    return { value: text, warning: `NISN biasanya 10 digit (terbaca ${text.length} digit).` };
  }
  return { value: text };
}

function parsePhone(raw: unknown): { value: string | null } {
  if (raw === null || raw === undefined || raw === "") return { value: null };
  let text = cleanText(raw).replace(/[^\d+]/g, "");
  if (!text) return { value: null };
  if (text.startsWith("62")) text = `+${text}`;
  return { value: text };
}

function parseInteger(raw: unknown): { value: number | null; warning?: string } {
  if (raw === null || raw === undefined || raw === "") return { value: null };
  const numeric =
    typeof raw === "number"
      ? raw
      : Number(cleanText(raw).replace(/[^\d.-]/g, ""));
  if (!Number.isFinite(numeric)) {
    return { value: null, warning: "Angka tidak valid." };
  }
  const rounded = Math.trunc(numeric);
  if (rounded < 0) return { value: 0, warning: "Nilai negatif diubah menjadi 0." };
  return { value: rounded };
}

export function normalizeValue(
  type: FieldType,
  raw: unknown
): { value: string | number | null; warning?: string } {
  switch (type) {
    case "nisn":
      return parseNisn(raw);
    case "date":
      return parseDate(raw);
    case "gender":
      return parseGender(raw);
    case "blood":
      return parseBlood(raw);
    case "phone":
      return parsePhone(raw);
    case "int":
      return parseInteger(raw);
    default: {
      if (type === "text" && raw instanceof Date) {
        return { value: parseDate(raw).value };
      }
      const text = cleanText(raw);
      return { value: text || null };
    }
  }
}

export function buildParsedRows(
  fields: FieldDef[],
  headers: string[],
  dataRows: unknown[][],
  mapping: Record<string, string>
): ParsedRow[] {
  return dataRows.map((row, index) => {
    const values: ParsedValues = {};
    const issues: string[] = [];
    const warnings: string[] = [];

    for (const field of fields) {
      const header = mapping[field.key];
      const columnIndex = header ? headers.indexOf(header) : -1;
      const raw = columnIndex >= 0 ? row[columnIndex] : null;
      const normalized = normalizeValue(field.type, raw);

      values[field.key] = normalized.value;
      if (normalized.warning) warnings.push(`${field.label}: ${normalized.warning}`);
      if (field.required && (normalized.value === null || normalized.value === "")) {
        issues.push(`${field.label} wajib diisi.`);
      }
    }

    return { rowNumber: index + 2, values, issues, warnings };
  });
}

export function detectMapping(
  headers: string[],
  fields: FieldDef[]
): Record<string, string> {
  const mapping: Record<string, string> = {};
  const used = new Set<string>();

  // Pass 1 — exact alias matches.
  for (const field of fields) {
    const aliases = [field.label, ...field.aliases].map(canon);
    const match = headers.find((header) => !used.has(header) && aliases.includes(canon(header)));
    if (match) {
      mapping[field.key] = match;
      used.add(match);
    }
  }

  // Pass 2 — partial matches for anything still unmapped.
  for (const field of fields) {
    if (mapping[field.key]) continue;
    const aliases = [field.label, ...field.aliases].map(canon);
    const match = headers.find((header) => {
      if (used.has(header)) return false;
      const candidate = canon(header);
      if (!candidate) return false;
      return aliases.some((alias) => candidate.includes(alias) || alias.includes(candidate));
    });
    if (match) {
      mapping[field.key] = match;
      used.add(match);
    }
  }

  for (const field of fields) {
    if (!mapping[field.key]) mapping[field.key] = "";
  }

  return mapping;
}

export function bigrams(value: string): Set<string> {
  const text = canon(value).replace(/\s+/g, " ");
  const result = new Set<string>();
  for (let i = 0; i < text.length - 1; i += 1) result.add(text.slice(i, i + 2));
  return result;
}

export function similarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (canon(a) === canon(b)) return 1;
  const left = bigrams(a);
  const right = bigrams(b);
  if (left.size === 0 || right.size === 0) return 0;
  let intersection = 0;
  left.forEach((gram) => {
    if (right.has(gram)) intersection += 1;
  });
  return (2 * intersection) / (left.size + right.size);
}

export function templateCsv(fields: FieldDef[]): string {
  const header = fields.map((field) => field.label).join(",");
  const sample = fields
    .map((field) => {
      if (!field.required) return "";
      switch (field.type) {
        case "nisn":
          return "0091234567";
        case "date":
          return "2010-01-31";
        case "gender":
          return "L";
        case "blood":
          return "O";
        case "int":
          return "10";
        default:
          return "Contoh";
      }
    })
    .join(",");
  return `${header}\n${sample}\n`;
}
