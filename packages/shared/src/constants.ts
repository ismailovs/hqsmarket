export const UNITS = ["dona", "m²", "m³", "kg", "tonna", "rulon", "qop", "litr", "metr", "paket"] as const;

export const ORDER_STATUSES = ["new", "confirmed", "ready", "delivered", "cancelled"] as const;

export const STORE_STATUSES = ["pending", "approved", "rejected", "suspended"] as const;

export const DEFAULT_REGION_CODE = "khorezm";

/** Telegram bot @username (without @). Override via NEXT_PUBLIC_BOT_USERNAME. */
export const DEFAULT_BOT_USERNAME = "hqsmarket";

export function telegramBotHandle(username: string = DEFAULT_BOT_USERNAME): string {
  const handle = username.replace(/^@/, "");
  return `@${handle}`;
}

export function telegramBotUrl(username: string = DEFAULT_BOT_USERNAME): string {
  return `https://t.me/${username.replace(/^@/, "")}`;
}

export const KHOREZM_CITIES = [
  { name_uz: "Urganch", name_ru: "Ургенч", lat: 41.5500, lng: 60.6333 },
  { name_uz: "Xiva", name_ru: "Хива", lat: 41.3783, lng: 60.3639 },
  { name_uz: "Hazorasp", name_ru: "Хазарасп", lat: 41.3197, lng: 61.0761 },
  { name_uz: "Shovot", name_ru: "Шовот", lat: 41.6558, lng: 60.2936 },
  { name_uz: "Gurlan", name_ru: "Гурлен", lat: 41.8411, lng: 60.3919 },
] as const;

export const PRODUCT_CATEGORIES = [
  { slug: "sement", name_uz: "Sement", name_ru: "Цемент" },
  { slug: "gisht", name_uz: "G'isht", name_ru: "Кирпич" },
  { slug: "armatura", name_uz: "Armatura", name_ru: "Арматура" },
  { slug: "qum-shagal", name_uz: "Qum va shag'al", name_ru: "Песок и щебень" },
  { slug: "beton", name_uz: "Beton", name_ru: "Бетон" },
  { slug: "bo-yoq", name_uz: "Bo'yoq", name_ru: "Краска" },
  { slug: "plitka", name_uz: "Plitka", name_ru: "Плитка" },
  { slug: "gips", name_uz: "Gips va shpaklevka", name_ru: "Гипс и шпаклёвка" },
  { slug: "suvoq", name_uz: "Suvoqlar", name_ru: "Сухие смеси" },
  { slug: "yog-och", name_uz: "Yog'och materiallar", name_ru: "Пиломатериалы" },
  { slug: "tom-yop", name_uz: "Tom yopish", name_ru: "Кровля" },
  { slug: "elektr", name_uz: "Elektr jihozlari", name_ru: "Электрика" },
  { slug: "santexnika", name_uz: "Santexnika", name_ru: "Сантехника" },
  { slug: "metall", name_uz: "Metall profil", name_ru: "Металлопрофиль" },
  { slug: "penoblok", name_uz: "Penoblok / gazoblok", name_ru: "Пеноблок / газоблок" },
  { slug: "izolyatsiya", name_uz: "Izolyatsiya", name_ru: "Изоляция" },
  { slug: "asbob", name_uz: "Asbob-uskunalar", name_ru: "Инструменты" },
  { slug: "eshik-deraza", name_uz: "Eshik va deraza", name_ru: "Двери и окна" },
] as const;

export const SEARCH_SYNONYMS: Record<string, string[]> = {
  sement: ["sement", "semnt", "cement", "ciment", "цемент", "семент", "semend"],
  armatura: ["armatura", "armatr", "armat", "armatur", "арматура", "арматр", "armature"],
  gisht: ["gisht", "g'isht", "gisht", "gish", "кирпич", "kirpich", "гишт", "kirpich", "brick"],
  boyoq: ["bo'yoq", "boyoq", "buyok", "bo yoq", "краска", "kraska", "boq", "бўёқ"],
  plitka: ["plitka", "plita", "плитка", "tile"],
  qum: ["qum", "песок", "pesok", "sand"],
  shagal: ["shag'al", "shagal", "shagal", "щебень", "sheben"],
  beton: ["beton", "бетон", "concrete"],
  gips: ["gips", "гипс", "shpaklevka", "шпаклёвка"],
  penoblok: ["penoblok", "gazoblok", "пеноблок", "газоблок"],
  eshik: ["eshik", "эшик", "ишик", "eshiklar", "эshiklar", "door", "doors"],
  deraza: ["deraza", "дераза", "окно", "okno", "window"],
  santexnika: ["santexnika", "сантехника", "truba", "труба"],
  elektr: ["elektr", "электр", "kabel", "кабель", "sim", "провод"],
  furnitura: ["furnitura", "фурнитура", "qulf", "қулф", "petlya", "петля"],
  kuzoynak: [
    "kuzoynak",
    "ko'zoynak",
    "kuzoynagi",
    "ko'zoynagi",
    "кўзойнаги",
    "кўзойнак",
    "himoya",
    "himoya kuzoynak",
    "ҳимоя",
    "ҳимоя кўзойнаги",
  ],
};
