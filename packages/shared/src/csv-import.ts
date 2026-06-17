import { csvImportRowSchema, type CsvImportRow } from "./validation.js";

export interface CsvParseResult {
  rows: CsvImportRow[];
  errors: string[];
  delimiter: "," | "\t" | ";";
  totalLines: number;
}

const HEADER_ALIASES: Record<string, string> = {
  product_name: "product_name",
  mahsulot: "product_name",
  product: "product_name",
  nomi: "product_name",
  name: "product_name",
  category: "category",
  kategoriya: "category",
  bo_lim: "category",
  brand: "brand",
  brend: "brand",
  unit: "unit",
  birlik: "unit",
  price: "price",
  narx: "price",
  price_bulk: "price_bulk",
  bulk_price: "price_bulk",
  ulgurji: "price_bulk",
  bulk_min_qty: "bulk_min_qty",
  stock_qty: "stock_qty",
  stock: "stock_qty",
  ombor: "stock_qty",
  sku: "sku",
  kod: "sku",
};

const UNIT_ALIASES: Record<string, string> = {
  qop: "qop",
  "қоп": "qop",
  kop: "qop",
  dona: "dona",
  "дона": "dona",
  metr: "metr",
  "метр": "metr",
  m: "metr",
  m2: "m²",
  "м2": "m²",
  "m²": "m²",
  m3: "m³",
  "м3": "m³",
  "m³": "m³",
  kg: "kg",
  "кг": "kg",
  rulon: "rulon",
  "рулон": "rulon",
  litr: "litr",
  l: "litr",
  paket: "paket",
  "қути": "paket",
  quti: "paket",
  list: "dona",
  "лист": "dona",
  komplekt: "dona",
  "комплект": "dona",
  chelak: "qop",
  "челak": "qop",
  "челак": "dona",
  kanistr: "litr",
  "канистр": "litr",
  banka: "litr",
  "банкa": "litr",
  "банка": "litr",
  juft: "dona",
  "жуфт": "dona",
  tonna: "tonna",
  "тонна": "tonna",
};

function stripBom(text: string): string {
  return text.replace(/^\uFEFF/, "");
}

function normalizeHeader(header: string): string {
  const key = header.trim().toLowerCase().replace(/\s+/g, "_");
  return HEADER_ALIASES[key] ?? key;
}

export function normalizeImportUnit(unit: string): string {
  const key = unit.trim().toLowerCase();
  return UNIT_ALIASES[key] ?? unit.trim();
}

function detectDelimiter(line: string): "," | "\t" | ";" {
  const tabs = (line.match(/\t/g) ?? []).length;
  const semis = (line.match(/;/g) ?? []).length;
  const commas = (line.match(/,/g) ?? []).length;
  if (tabs >= semis && tabs >= commas && tabs > 0) return "\t";
  if (semis > commas) return ";";
  return ",";
}

function splitLine(line: string, delimiter: "," | "\t" | ";"): string[] {
  if (delimiter === "\t") {
    return line.split("\t").map((value) => value.trim());
  }

  const values: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i]!;
    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (char === delimiter && !inQuotes) {
      values.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }

  values.push(current.trim());
  return values;
}

export function parseImportCsv(csv: string): CsvParseResult {
  const text = stripBom(csv.trim());
  if (!text) {
    return { rows: [], errors: ["Empty file"], delimiter: ",", totalLines: 0 };
  }

  const lines = text.split(/\r?\n/).filter((line) => line.trim());
  if (lines.length < 2) {
    return {
      rows: [],
      errors: ["Need a header row and at least one data row"],
      delimiter: ",",
      totalLines: Math.max(lines.length - 1, 0),
    };
  }

  const delimiter = detectDelimiter(lines[0]!);
  const rawHeaders = splitLine(lines[0]!, delimiter);
  const headers = rawHeaders.map(normalizeHeader);

  const required = ["product_name", "unit", "price"];
  const missing = required.filter((column) => !headers.includes(column));
  if (missing.length) {
    return {
      rows: [],
      errors: [
        `Missing columns: ${missing.join(", ")}`,
        `Detected delimiter: ${delimiter === "\t" ? "TAB" : delimiter}`,
        `Found headers: ${rawHeaders.join(" | ")}`,
      ],
      delimiter,
      totalLines: lines.length - 1,
    };
  }

  const rows: CsvImportRow[] = [];
  const errors: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = splitLine(lines[i]!, delimiter);
    const row: Record<string, string> = {};
    headers.forEach((header, index) => {
      if (header) row[header] = values[index] ?? "";
    });

    if (row.unit) row.unit = normalizeImportUnit(row.unit);

    const parsed = csvImportRowSchema.safeParse(row);
    if (parsed.success) {
      rows.push(parsed.data);
    } else {
      const label = row.product_name || `line ${i + 1}`;
      const issues = parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ");
      errors.push(`${label}: ${issues}`);
    }
  }

  return { rows, errors, delimiter, totalLines: lines.length - 1 };
}
