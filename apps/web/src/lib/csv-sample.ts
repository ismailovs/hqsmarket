export type SampleCsvLang = "uz" | "ru";

const HEADERS = [
  "product_name",
  "category",
  "brand",
  "unit",
  "price",
  "price_bulk",
  "bulk_min_qty",
  "stock_qty",
  "sku",
];

/** 10 demo building materials — matches import format */
const SAMPLE_ROWS: Record<SampleCsvLang, string[][]> = {
  uz: [
    ["Sement M500 50kg", "sement", "Akhangarancement", "qop", "72000", "68000", "50", "500", "SEM-M500-50"],
    ["Sement M400 50kg", "sement", "Qizilqumsement", "qop", "65000", "62000", "50", "300", "SEM-M400-50"],
    ["G'isht qizil 1 dona", "g'isht", "", "dona", "1200", "1000", "1000", "50000", "GSH-QIZIL"],
    ["Armatura 12mm", "armatura", "MetallServis", "metr", "28000", "25000", "100", "200", "ARM-12"],
    ["Armatura 10mm", "armatura", "MetallServis", "metr", "22000", "20000", "100", "400", "ARM-10"],
    ["Qum qurilish 1 m3", "qum", "", "m³", "350000", "320000", "5", "50", "QUM-1M3"],
    ["Shag'al 5-20mm 1 m3", "shag'al", "", "m³", "420000", "390000", "3", "30", "SHG-520"],
    ["Bo'yoq ichki oq 15l", "bo'yoq", "Nippon", "litr", "185000", "170000", "10", "40", "BOY-OQ-15"],
    ["Plitka 60x60 krem", "plitka", "Kerama Marazzi", "m²", "95000", "88000", "20", "200", "PLT-6060-KR"],
    ["Gips Knauf 30kg", "gips", "Knauf", "qop", "42000", "39000", "20", "100", "GIPS-KNAUF-30"],
  ],
  ru: [
    ["Цемент M500 50кг", "цемент", "Akhangarancement", "qop", "72000", "68000", "50", "500", "SEM-M500-50"],
    ["Цемент M400 50кг", "цемент", "Qizilqumsement", "qop", "65000", "62000", "50", "300", "SEM-M400-50"],
    ["Кирпич красный 1 шт", "кирпич", "", "dona", "1200", "1000", "1000", "50000", "GSH-QIZIL"],
    ["Арматура 12мм", "арматура", "MetallServis", "metr", "28000", "25000", "100", "200", "ARM-12"],
    ["Арматура 10мм", "арматура", "MetallServis", "metr", "22000", "20000", "100", "400", "ARM-10"],
    ["Песок строительный 1 м3", "песок", "", "m³", "350000", "320000", "5", "50", "QUM-1M3"],
    ["Щебень 5-20мм 1 м3", "щебень", "", "m³", "420000", "390000", "3", "30", "SHG-520"],
    ["Краска interior белая 15л", "краска", "Nippon", "litr", "185000", "170000", "10", "40", "BOY-OQ-15"],
    ["Плитка 60x60 крем", "плитка", "Kerama Marazzi", "m²", "95000", "88000", "20", "200", "PLT-6060-KR"],
    ["Гипс Knauf 30кг", "гипс", "Knauf", "qop", "42000", "39000", "20", "100", "GIPS-KNAUF-30"],
  ],
};

function escapeCsvField(value: string): string {
  if (/[",\n\r]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export function buildSampleImportCsv(lang: SampleCsvLang): string {
  const rows = SAMPLE_ROWS[lang].map((row) => row.map(escapeCsvField).join(","));
  return [HEADERS.join(","), ...rows].join("\n");
}

export function downloadSampleImportCsv(lang: SampleCsvLang): void {
  const csv = buildSampleImportCsv(lang);
  const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = lang === "ru" ? "namuna-katalog-ru.csv" : "namuna-katalog-uz.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export function sampleImportCsvPreview(lang: SampleCsvLang, maxLines = 6): string {
  const lines = buildSampleImportCsv(lang).split("\n");
  const preview = lines.slice(0, maxLines);
  if (lines.length > maxLines) preview.push("...");
  return preview.join("\n");
}
