import { PRODUCT_CATEGORIES, SEARCH_SYNONYMS } from "./constants.js";
import type { Language } from "./types.js";

export function normalizeSearchQuery(query: string): string {
  return query
    .toLowerCase()
    .trim()
    .replace(/[''`ʻʼ]/g, "'")
    .replace(/[ё]/g, "е")
    .replace(/\s+/g, " ");
}

export interface MaterialMatch {
  key: string;
  searchQuery: string;
  labelUz: string;
  labelRu: string;
}

export interface SearchCorrection {
  original: string;
  searchQuery: string;
  label: string;
}

export interface ResolvedSearchInput {
  original: string;
  searchQuery: string;
  correction: SearchCorrection | null;
  suggestions: SearchCorrection[];
}

interface MaterialEntry {
  key: string;
  searchQuery: string;
  labelUz: string;
  labelRu: string;
  terms: string[];
}

function stripDiacritics(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "");
}

function normalizeTerm(value: string): string {
  return stripDiacritics(normalizeSearchQuery(value)).replace(/[^a-z0-9\u0400-\u04ff\s'-]/g, "");
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const matrix = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i]![j] = Math.min(
        matrix[i - 1]![j]! + 1,
        matrix[i]![j - 1]! + 1,
        matrix[i - 1]![j - 1]! + cost
      );
    }
  }

  return matrix[a.length]![b.length]!;
}

function maxDistanceFor(term: string): number {
  const len = term.length;
  if (len <= 3) return 1;
  if (len <= 5) return 2;
  return 3;
}

function buildMaterialDictionary(): MaterialEntry[] {
  const byKey = new Map<string, MaterialEntry>();

  for (const category of PRODUCT_CATEGORIES) {
    const key = category.slug.split("-")[0] ?? category.slug;
    const entry: MaterialEntry = {
      key,
      searchQuery: category.name_uz.split(" ")[0] ?? category.name_uz,
      labelUz: category.name_uz,
      labelRu: category.name_ru,
      terms: [
        category.slug,
        category.name_uz,
        category.name_ru,
        category.slug.replace(/-/g, " "),
      ].map(normalizeTerm),
    };
    byKey.set(key, entry);
  }

  for (const [key, synonyms] of Object.entries(SEARCH_SYNONYMS)) {
    const entry =
      byKey.get(key) ??
      ({
        key,
        searchQuery: synonyms[0] ?? key,
        labelUz: synonyms[0] ?? key,
        labelRu: synonyms.find((s) => /[\u0400-\u04ff]/.test(s)) ?? synonyms[0] ?? key,
        terms: [],
      } satisfies MaterialEntry);

    entry.terms.push(...synonyms.map(normalizeTerm));
    entry.terms = Array.from(new Set(entry.terms.filter(Boolean)));
    byKey.set(key, entry);
  }

  return Array.from(byKey.values());
}

const MATERIAL_DICTIONARY = buildMaterialDictionary();

function labelFor(entry: MaterialEntry, lang: Language): string {
  return lang === "ru" ? entry.labelRu : entry.labelUz;
}

export function matchMaterialTerm(input: string, lang: Language = "uz"): MaterialMatch | null {
  const normalized = normalizeTerm(input);
  if (normalized.length < 2) return null;

  for (const entry of MATERIAL_DICTIONARY) {
    if (entry.terms.some((term) => term === normalized)) {
      return {
        key: entry.key,
        searchQuery: entry.searchQuery,
        labelUz: entry.labelUz,
        labelRu: entry.labelRu,
      };
    }
  }

  for (const entry of MATERIAL_DICTIONARY) {
    if (
      entry.terms.some(
        (term) =>
          term.length >= 3 &&
          (normalized.includes(term) || term.includes(normalized) || normalized.startsWith(term.slice(0, 3)))
      )
    ) {
      return {
        key: entry.key,
        searchQuery: entry.searchQuery,
        labelUz: entry.labelUz,
        labelRu: entry.labelRu,
      };
    }
  }

  let best: { entry: MaterialEntry; distance: number } | null = null;
  for (const entry of MATERIAL_DICTIONARY) {
    for (const term of entry.terms) {
      if (term.length < 2) continue;
      const distance = levenshtein(normalized, term);
      if (distance > maxDistanceFor(term)) continue;
      if (!best || distance < best.distance) {
        best = { entry, distance };
      }
    }
  }

  if (!best) return null;

  return {
    key: best.entry.key,
    searchQuery: best.entry.searchQuery,
    labelUz: best.entry.labelUz,
    labelRu: best.entry.labelRu,
  };
}

export function suggestMaterialTerms(input: string, lang: Language = "uz", limit = 3): SearchCorrection[] {
  const normalized = normalizeTerm(input);
  if (normalized.length < 2) return [];

  const scored = MATERIAL_DICTIONARY.flatMap((entry) =>
    entry.terms.map((term) => ({
      entry,
      distance: levenshtein(normalized, term),
      maxDistance: maxDistanceFor(term),
    }))
  )
    .filter((item) => item.distance <= item.maxDistance)
    .sort((a, b) => a.distance - b.distance);

  const seen = new Set<string>();
  const suggestions: SearchCorrection[] = [];

  for (const item of scored) {
    const label = labelFor(item.entry, lang);
    if (seen.has(item.entry.key)) continue;
    seen.add(item.entry.key);
    suggestions.push({
      original: input,
      searchQuery: item.entry.searchQuery,
      label,
    });
    if (suggestions.length >= limit) break;
  }

  return suggestions;
}

export function resolveSearchInput(query: string, lang: Language = "uz"): ResolvedSearchInput {
  const original = query.trim();
  const match = matchMaterialTerm(original, lang);

  if (!match) {
    return {
      original,
      searchQuery: original,
      correction: null,
      suggestions: suggestMaterialTerms(original, lang),
    };
  }

  const normalizedOriginal = normalizeTerm(original);
  const entry = MATERIAL_DICTIONARY.find((item) => item.key === match.key);
  const exactMatch = entry?.terms.includes(normalizedOriginal) ?? false;

  return {
    original,
    searchQuery: match.searchQuery,
    correction: exactMatch
      ? null
      : {
          original,
          searchQuery: match.searchQuery,
          label: lang === "ru" ? match.labelRu : match.labelUz,
        },
    suggestions: [],
  };
}

export function expandSearchTerms(query: string): string[] {
  const normalized = normalizeSearchQuery(query);
  const terms = new Set<string>([normalized, query.trim()]);

  const match = matchMaterialTerm(query);
  if (match) {
    terms.add(match.searchQuery);
    terms.add(match.labelUz);
    terms.add(match.labelRu);
  }

  for (const [key, synonyms] of Object.entries(SEARCH_SYNONYMS)) {
    if (synonyms.some((s) => normalized.includes(normalizeTerm(s)) || normalizeTerm(s).includes(normalized))) {
      synonyms.forEach((s) => terms.add(s));
      terms.add(key);
    }
  }

  return Array.from(terms).filter(Boolean);
}

/** Latin ↔ Cyrillic fragments common in Uzbek building-material names */
const SCRIPT_VARIANT_PAIRS: Array<[string, string]> = [
  ["eshik", "эшик"],
  ["sement", "семент"],
  ["gisht", "гишт"],
  ["g'isht", "гишт"],
  ["armatura", "арматура"],
  ["plitka", "плитка"],
  ["boyoq", "бўёқ"],
  ["bo'yoq", "бўёқ"],
  ["qum", "қум"],
  ["shagal", "шагал"],
  ["shag'al", "шагал"],
  ["beton", "бетон"],
  ["gips", "гипс"],
  ["kraska", "краска"],
  ["deraza", "дераза"],
  ["santexnika", "сантехника"],
  ["elektr", "электр"],
  ["kabel", "кабель"],
  ["furnitura", "фурнитура"],
  ["temir", "темир"],
  ["yog'och", "ёғоч"],
  ["blok", "блок"],
  ["penoplast", "пенопласт"],
  ["himoya", "ҳимоя"],
  ["kuzoynak", "кўзойнаги"],
  ["ko'zoynak", "кўзойнаги"],
  ["kuzoynagi", "кўзойнаги"],
];

const LATIN_DIGRAPHS: Array<[string, string]> = [
  ["sh", "ш"],
  ["ch", "ч"],
  ["o'", "ў"],
  ["g'", "ғ"],
  ["ya", "я"],
  ["yo", "ё"],
  ["yu", "ю"],
];

const LATIN_TO_CYRILLIC_CHAR: Record<string, string> = {
  a: "а",
  b: "б",
  d: "д",
  e: "е",
  f: "ф",
  g: "г",
  h: "ҳ",
  i: "и",
  j: "ж",
  k: "к",
  l: "л",
  m: "м",
  n: "н",
  o: "о",
  p: "п",
  q: "қ",
  r: "р",
  s: "с",
  t: "т",
  u: "у",
  v: "в",
  w: "в",
  x: "х",
  y: "й",
  z: "з",
  "'": "",
};

const CYRILLIC_TO_LATIN_CHAR: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "g",
  д: "d",
  е: "e",
  ё: "yo",
  ж: "j",
  з: "z",
  и: "i",
  й: "y",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ф: "f",
  х: "x",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  ъ: "",
  ы: "i",
  ь: "",
  э: "e",
  ю: "yu",
  я: "ya",
  ғ: "g'",
  ҳ: "h",
  қ: "q",
  ў: "o'",
  ә: "a",
};

export function latinToCyrillicUz(text: string): string {
  let result = text.toLowerCase();
  for (const [from, to] of LATIN_DIGRAPHS) {
    result = result.replaceAll(from, to);
  }
  return [...result].map((ch) => LATIN_TO_CYRILLIC_CHAR[ch] ?? ch).join("");
}

export function cyrillicToLatinUz(text: string): string {
  const lower = text.toLowerCase();
  return [...lower].map((ch) => CYRILLIC_TO_LATIN_CHAR[ch] ?? ch).join("");
}

function addSpellingVariants(term: string, bucket: Set<string>) {
  const lower = term.toLowerCase();

  if (lower.startsWith("kuz")) {
    const rest = lower.slice(3);
    const koVariant = `ko'z${rest}`;
    bucket.add(koVariant);
    bucket.add(latinToCyrillicUz(koVariant));
    bucket.add(latinToCyrillicUz(lower).replace("куз", "кўз"));
  }

  if (lower.startsWith("ko'z")) {
    bucket.add(latinToCyrillicUz(lower));
  }

  if (lower.endsWith("nak") && lower.length > 4) {
    const stem = lower.slice(0, -3);
    bucket.add(`${stem}nagi`);
    bucket.add(latinToCyrillicUz(`${stem}nagi`));
  }

  if (lower.endsWith("nagi") && lower.length > 5) {
    const stem = lower.slice(0, -4);
    bucket.add(`${stem}nak`);
    bucket.add(latinToCyrillicUz(`${stem}nak`));
  }
}

function collectTermVariants(term: string, bucket: Set<string>) {
  const trimmed = term.trim();
  if (trimmed.length < 2) return;

  addScriptVariants(trimmed, bucket);
  addSpellingVariants(trimmed, bucket);
}

function addScriptVariants(term: string, bucket: Set<string>) {
  const lower = term.toLowerCase();
  bucket.add(term);

  const cyrillic = latinToCyrillicUz(lower);
  if (cyrillic !== lower) bucket.add(cyrillic);

  const latin = cyrillicToLatinUz(lower);
  if (latin !== lower) bucket.add(latin);

  for (const [latinFragment, cyrillicFragment] of SCRIPT_VARIANT_PAIRS) {
    if (lower.includes(latinFragment)) {
      bucket.add(lower.replaceAll(latinFragment, cyrillicFragment));
    }
    if (lower.includes(cyrillicFragment)) {
      bucket.add(lower.replaceAll(cyrillicFragment, latinFragment));
    }
  }
}

/** All DB search strings to try for a user query (Latin, Cyrillic, synonyms). */
export function buildSearchQueries(query: string, lang: Language = "uz"): string[] {
  const resolved = resolveSearchInput(query, lang);
  const terms = new Set<string>();

  const seeds = new Set<string>([
    query.trim(),
    resolved.searchQuery,
    ...expandSearchTerms(query),
    ...expandSearchTerms(resolved.searchQuery),
  ]);

  for (const seed of seeds) {
    if (!seed) continue;
    collectTermVariants(seed, terms);
    for (const word of seed.split(/\s+/).filter((part) => part.length >= 2)) {
      collectTermVariants(word, terms);
    }
  }

  return Array.from(terms)
    .map((term) => term.trim())
    .filter((term) => term.length >= 2);
}

export function parseMultiItemQuery(text: string, lang: Language = "uz"): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  const byDelimiter = trimmed
    .split(/[,;\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);

  if (byDelimiter.length > 1) {
    return byDelimiter.flatMap((item) => buildSearchQueries(item, lang).slice(0, 1));
  }

  const words = trimmed.split(/\s+/).filter((word) => word.length >= 2);
  if (words.length > 1) {
    const matches = words
      .map((word) => matchMaterialTerm(word, lang))
      .filter((match): match is MaterialMatch => match !== null);

    if (matches.length >= 2) {
      return matches.flatMap((match) => buildSearchQueries(match.searchQuery, lang).slice(0, 1));
    }
  }

  return buildSearchQueries(trimmed, lang).slice(0, 1);
}

/** User-facing list of materials for multi-search (before script expansion). */
export function extractMultiSearchQueries(text: string, lang: Language = "uz"): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  const byDelimiter = trimmed
    .split(/[,;\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);

  if (byDelimiter.length > 1) return byDelimiter;

  const words = trimmed.split(/\s+/).filter((word) => word.length >= 2);
  if (words.length > 1) {
    const materialWords = words.filter((word) => matchMaterialTerm(word, lang));
    if (materialWords.length >= 2) return materialWords;
    return words;
  }

  return [trimmed];
}

export function buildTsQuery(terms: string[]): string {
  return terms
    .map((term) => term.replace(/[^\w\u0400-\u04FF\s'-]/g, "").trim())
    .filter(Boolean)
    .map((term) => `${term}:*`)
    .join(" | ");
}
