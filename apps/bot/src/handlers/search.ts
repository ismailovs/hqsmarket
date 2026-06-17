import {
  formatDistance,
  formatPrice,
  extractMultiSearchQueries,
  productName,
  resolveSearchInput,
  suggestMaterialTerms,
  t,
  yandexMapsLink,
  type Language,
  type ResolvedSearchInput,
  type SearchCorrection,
  type SearchResult,
} from "@arzonqurilish/shared";
import { InlineKeyboard, Keyboard } from "grammy";
import type { Context } from "../context.js";
import { replyLabel } from "../keyboards/reply-menu.js";

export function languageKeyboard() {
  return new InlineKeyboard()
    .text("🇺🇿 O'zbekcha", "lang:uz")
    .text("🇷🇺 Русский", "lang:ru");
}

export async function cityKeyboard() {
  const { getCities } = await import("../services/user-service.js");
  const cities = await getCities();
  const kb = new InlineKeyboard();
  cities.forEach((city: { id: string; name_uz: string }, i: number) => {
    if (i > 0 && i % 2 === 0) kb.row();
    kb.text(city.name_uz, `city:${city.id}`);
  });
  return kb;
}

export function locationKeyboard(lang: Language) {
  return new Keyboard()
    .requestLocation(replyLabel("shareLocation", lang))
    .row()
    .text(replyLabel("chooseCity", lang))
    .resized();
}

export function mainMenuKeyboard(lang: Language, webAppUrl: string) {
  const searchLabel = lang === "ru" ? "🔍 Поиск материалов" : "🔍 Materiallarni qidirish";
  const multiLabel = lang === "ru" ? "📋 Несколько товаров" : "📋 Bir nechta mahsulot";
  return new InlineKeyboard()
    .webApp(searchLabel, `${webAppUrl.replace(/\/$/, "")}/mini-app`)
    .row()
    .webApp(multiLabel, `${webAppUrl.replace(/\/$/, "")}/mini-app?tab=multi`)
    .row()
    .text(t("myOrders", lang), "orders")
    .text(t("settings", lang), "settings")
    .row()
    .text(t("partnerApply", lang), "partner");
}

export function formatSearchResult(result: SearchResult, lang: Language, index: number): string {
  const name = productName(result, lang);
  const price = formatPrice(Number(result.price), lang);
  const stock = result.in_stock ? t("inStock", lang) : t("outOfStock", lang);
  const dist = result.distance_km !== null ? formatDistance(Number(result.distance_km), lang) : "";

  let text = `<b>${index}. ${name}</b> (${result.unit})\n`;
  text += `💰 ${price}`;
  if (result.price_bulk) {
    text += ` | ${t("bulkPrice", lang)}: ${formatPrice(Number(result.price_bulk), lang)}`;
  }
  text += `\n🏪 ${result.store_name}\n`;
  text += `📍 ${result.store_address}\n`;
  if (result.store_landmark?.trim()) {
    text += `🧭 ${result.store_landmark.trim()}\n`;
  }
  if (dist) text += `📏 ${t("distance", lang)}: ${dist}\n`;
  text += `✅ ${stock} | ⭐ ${Number(result.store_rating_avg).toFixed(1)}\n`;
  text += `📞 ${result.store_phone}\n`;
  text += `🕐 ${t("updatedAt", lang)}: ${new Date(result.updated_at).toLocaleDateString(lang === "ru" ? "ru-RU" : "uz-UZ")}`;

  return text;
}

export function resultActionsKeyboard(result: SearchResult, lang: Language) {
  const phone = result.store_phone.replace(/\s/g, "");
  return new InlineKeyboard()
    .text(t("callStore", lang), `call:${phone}`)
    .url(t("viewMap", lang), yandexMapsLink(result.lat, result.lng, result.store_name));
}

function sortByPriceAsc(results: SearchResult[]): SearchResult[] {
  return [...results].sort((a, b) => Number(a.price) - Number(b.price));
}

function truncateButtonLabel(text: string, max = 64): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1)}…`;
}

function truncatePart(text: string, max: number): string {
  if (text.length <= max) return text;
  return max <= 1 ? "…" : `${text.slice(0, max - 1)}…`;
}

function formatSearchResultButtonLabel(result: SearchResult, index: number, lang: Language): string {
  const sep = " · ";
  const orient = result.store_landmark?.trim();
  const parts = [
    truncatePart(productName(result, lang), orient ? 14 : 18),
    truncatePart(formatPrice(Number(result.price), lang), orient ? 10 : 12),
    truncatePart(result.store_name, orient ? 10 : 14),
    ...(orient ? [truncatePart(orient, 10)] : []),
  ];
  return truncateButtonLabel(`${index + 1}. ${parts.join(sep)}`, 64);
}

export function formatSearchResultsHeader(
  results: SearchResult[],
  lang: Language,
  query: string
): string {
  const count = results.length;

  let text =
    lang === "ru"
      ? `🔍 <b>«${query}»</b> — найдено ${count}\n<i>Сортировка: цена от низкой к высокой</i>\n\n`
      : `🔍 <b>«${query}»</b> — ${count} ta topildi\n<i>Narx: pastdan yuqoriga</i>\n\n`;

  text +=
    lang === "ru"
      ? "👇 Выберите товар из списка:"
      : "👇 Ro'yxatdan mahsulotni tanlang:";

  return text;
}

export function formatSearchResultsList(
  results: SearchResult[],
  lang: Language,
  query: string
): string {
  return formatSearchResultsHeader(results, lang, query);
}

export function searchResultsListKeyboard(results: SearchResult[], lang: Language): InlineKeyboard {
  const sorted = sortByPriceAsc(results);
  const kb = new InlineKeyboard();

  sorted.forEach((result, index) => {
    const label = formatSearchResultButtonLabel(result, index, lang);
    if (index > 0) kb.row();
    kb.text(label, `item:${result.store_product_id}`);
  });

  return kb;
}

function formatStoreGroupHeader(
  items: SearchResult[],
  lang: Language,
  storeName: string,
  itemsFound: number,
  itemsTotal: number,
  totalPrice: number
): string {
  const landmark = items[0]?.store_landmark?.trim();
  let text =
    lang === "ru"
      ? `🏪 <b>${storeName}</b>\nНайдено: ${itemsFound}/${itemsTotal} | Сумма: ${formatPrice(totalPrice, lang)}\n`
      : `🏪 <b>${storeName}</b>\nTopildi: ${itemsFound}/${itemsTotal} | Jami: ${formatPrice(totalPrice, lang)}\n`;

  if (landmark) {
    text += `🧭 ${landmark}\n`;
  }

  text +=
    lang === "ru"
      ? `<i>Цены по возрастанию</i>\n\n👇 Выберите товар:`
      : `<i>Narx: pastdan yuqoriga</i>\n\n👇 Mahsulotni tanlang:`;

  return text;
}

function storeGroupKeyboard(items: SearchResult[], lang: Language): InlineKeyboard {
  const kb = searchResultsListKeyboard(items, lang);
  const phone = items[0]?.store_phone.replace(/\s/g, "") ?? "";
  const storeName = items[0]?.store_name ?? "";
  kb.row()
    .text(t("callStore", lang), `call:${phone}`)
    .url(t("viewMap", lang), yandexMapsLink(items[0]!.lat, items[0]!.lng, storeName));
  return kb;
}

export async function handleSearchResultDetail(ctx: Context, storeProductId: string) {
  const lang = ctx.session.language ?? "uz";
  let result = ctx.session.lastSearchResults?.find((r) => r.store_product_id === storeProductId);

  if (!result) {
    const { getStoreProductSearchResult } = await import("../services/user-service.js");
    result =
      (await getStoreProductSearchResult(storeProductId, {
        lat: ctx.session.user?.lat,
        lng: ctx.session.user?.lng,
      })) ?? undefined;
  }

  if (!result) {
    await ctx.reply(
      lang === "ru"
        ? "Товар не найден. Повторите поиск."
        : "Mahsulot topilmadi. Qayta qidiring."
    );
    return;
  }

  if (!result.in_stock) {
    await ctx.reply(
      lang === "ru"
        ? "Этот товар временно недоступен."
        : "Bu mahsulot vaqtincha faol emas."
    );
    return;
  }

  const sorted = sortByPriceAsc(ctx.session.lastSearchResults ?? [result]);
  const index = sorted.findIndex((r) => r.store_product_id === storeProductId) + 1;

  await ctx.reply(formatSearchResult(result, lang, index || 1), {
    parse_mode: "HTML",
    reply_markup: resultActionsKeyboard(result, lang),
  });
}

function correctionHint(resolved: ResolvedSearchInput, lang: Language): string | null {
  if (!resolved.correction) return null;
  return lang === "ru"
    ? `💡 Возможно, вы имели в виду: <b>${resolved.correction.label}</b>`
    : `💡 Balki siz <b>${resolved.correction.label}</b> deb qidirmoqchi edingiz?`;
}

function suggestionsKeyboard(suggestions: SearchCorrection[], lang: Language): InlineKeyboard {
  const kb = new InlineKeyboard();
  suggestions.forEach((item, index) => {
    if (index > 0) kb.row();
    kb.text(
      lang === "ru" ? `🔍 ${item.label}` : `🔍 ${item.label}`,
      `search:${encodeURIComponent(item.searchQuery)}`
    );
  });
  return kb;
}

async function runProductSearch(query: string, lang: Language, user: Context["session"]["user"]) {
  const resolved = resolveSearchInput(query, lang);
  const { searchProducts } = await import("../services/user-service.js");
  const opts = {
    cityId: user?.city_id,
    lat: user?.lat,
    lng: user?.lng,
    limit: 10,
    lang,
  };

  const results = await searchProducts(query, opts);

  return { results, resolved };
}

export async function handleSearch(ctx: Context, query: string) {
  const lang = ctx.session.language ?? "uz";
  const user = ctx.session.user;
  const { results, resolved } = await runProductSearch(query, lang, user);

  if (!results.length) {
    const suggestions = resolved.suggestions.length
      ? resolved.suggestions
      : suggestMaterialTerms(query, lang);

    if (suggestions.length) {
      const hint =
        lang === "ru"
          ? `❌ По запросу «${query}» ничего не найдено.\n\nВозможно, вы имели в виду:`
          : `❌ «${query}» bo'yicha hech narsa topilmadi.\n\nBalki quyidagilardan birini qidirmoqchi edingiz:`;
      await ctx.reply(hint, { reply_markup: suggestionsKeyboard(suggestions, lang) });
      return;
    }

    await ctx.reply(t("noResults", lang));
    return;
  }

  const hint = correctionHint(resolved, lang);
  const sorted = sortByPriceAsc(results);
  ctx.session.lastSearchResults = sorted;

  const headerText = formatSearchResultsHeader(sorted, lang, query);
  const prefix = hint ? `${hint}\n\n` : "";
  await ctx.reply(prefix + headerText, {
    parse_mode: "HTML",
    reply_markup: searchResultsListKeyboard(sorted, lang),
  });
}

export async function handleMultiSearch(ctx: Context, text: string) {
  const lang = ctx.session.language ?? "uz";
  const user = ctx.session.user;
  const userQueries = extractMultiSearchQueries(text, lang);

  if (userQueries.length < 2) {
    await handleSearch(ctx, text);
    return;
  }

  const corrections = userQueries.flatMap((item) => {
    const resolved = resolveSearchInput(item, lang);
    return resolved.correction ? [resolved.correction] : [];
  });

  const { searchMultiProductsGrouped } = await import("../services/user-service.js");
  const groups = await searchMultiProductsGrouped(userQueries, {
    cityId: user?.city_id,
    lat: user?.lat,
    lng: user?.lng,
    limit: 5,
    lang,
  });

  if (!groups.length) {
    const suggestions = suggestMaterialTerms(text, lang);
    if (suggestions.length) {
      const hint =
        lang === "ru"
          ? `❌ Ничего не найдено.\n\nПопробуйте:`
          : `❌ Hech narsa topilmadi.\n\nBalki quyidagilardan birini:`;
      await ctx.reply(hint, { reply_markup: suggestionsKeyboard(suggestions.slice(0, 3), lang) });
      return;
    }
    await ctx.reply(t("noResults", lang));
    return;
  }

  let header =
    lang === "ru"
      ? `📋 <b>${userQueries.length} товаров</b> — результаты по магазинам:`
      : `📋 <b>${userQueries.length} ta mahsulot</b> — do'konlar bo'yicha:`;

  if (corrections.length) {
    const labels = corrections.map((c) => c.label).join(", ");
    header +=
      lang === "ru"
        ? `\n💡 Исправлено: ${labels}`
        : `\n💡 Tuzatildi: ${labels}`;
  }

  const allItems = groups.flatMap((group) => group.items);
  ctx.session.lastSearchResults = sortByPriceAsc(allItems);

  await ctx.reply(header, { parse_mode: "HTML" });

  for (const group of groups) {
    const dist = group.distance_km ? formatDistance(Number(group.distance_km), lang) : "";
    let listText = formatStoreGroupHeader(
      group.items,
      lang,
      group.store_name,
      group.items_found,
      group.items_total,
      group.total_price
    );
    if (dist) {
      listText += lang === "ru" ? `\n📏 ${dist}` : `\n📏 ${dist}`;
    }

    await ctx.reply(listText, {
      parse_mode: "HTML",
      reply_markup: storeGroupKeyboard(group.items, lang),
    });
  }
}
