import { Keyboard } from "grammy";
import type { Language } from "@arzonqurilish/shared";

/** Reply keyboard button labels — must match exactly for bot.hears() */
export const replyLabels = {
  search: { uz: "🔍 Materiallarni Qidirish", ru: "🔍 Поиск Материалов" },
  multiSearch: { uz: "🔍 📦 Bir Nechta Mahsulot Qidirish", ru: "🔍 📦 Поиск Нескольких Товаров" },
  account: { uz: "🧑 Shahsiy Kabinet", ru: "🧑 Личный Кабинет" },
  feedback: { uz: "📝 Fikr Qoldirish", ru: "📝 Оставить Отзыв" },
  info: { uz: "📖 Malumotnoma Va Qo'llanma", ru: "📖 Справка И Инструкция" },
  language: { uz: "🌐 Tilni O'zgartirish", ru: "🌐 Изменить Язык" },
  partner: { uz: "🏪 Do'kon Sifatida Qo'shilish", ru: "🏪 Стать Партнёром" },
  chooseCity: { uz: "🏙 Shaharni Tanlash", ru: "🏙 Выбрать Город" },
  shareLocation: { uz: "📍 Joylashuvni Yuborish", ru: "📍 Отправить Местоположение" },
} as const;

export type ReplyLabelKey = keyof typeof replyLabels;

export function replyLabel(key: ReplyLabelKey, lang: Language): string {
  return replyLabels[key][lang];
}

/** All reply menu button texts (both languages) for matching incoming messages */
export function allReplyMenuTexts(): string[] {
  return Object.values(replyLabels).flatMap((l) => [l.uz, l.ru]);
}

export function isReplyMenuButton(text: string): boolean {
  return allReplyMenuTexts().includes(text);
}

/**
 * Persistent Reply Keyboard — the menu on the right/bottom in Telegram chat.
 * resize_keyboard: true — fits button width to screen
 */
/** Old menu labels — still accepted if Telegram cached the previous keyboard */
export const legacyReplyLabels = {
  howToUse: { uz: "Qanday foydalanish ❓", ru: "Как пользоваться ❓" },
  infoOld: { uz: "Ma'lumot 📖", ru: "Информация 📖" },
  infoMerged: { uz: "Ma'lumot va qo'llanma 📖", ru: "Информация 📖" },
  infoPrev: { uz: "Malumotnoma va qo'llanma", ru: "Справка и инструкция" },
  languageOld: { uz: "Til", ru: "Язык" },
  languagePrev: { uz: "Tilni o'zgartirish", ru: "Изменить язык" },
  accountOld: { uz: "Shaxsiy kabinet", ru: "Личный кабинет" },
  accountPrev: { uz: "Shahsiy kabinet", ru: "Личный кабинет" },
  feedbackOld: { uz: "Fikr qoldirish", ru: "Оставить отзыв" },
  feedbackPrev: { uz: "Fikr Qoldirish", ru: "Оставить отзыв" },
  partnerPrev: { uz: "do'kon sifatida qo'shilish", ru: "Стать партнёром" },
  searchOld: { uz: "Materiallarni qidirish", ru: "Поиск материалов" },
  searchTitle: { uz: "Materiallarni Qidirish", ru: "Поиск материалов" },
  accountCyrillic: { uz: "Шахsiy кабinет 👤", ru: "Аккаунт 👤" },
  searchEmoji: { uz: "🔍 Materiallarni qidirish", ru: "🔍 Поиск материалов" },
  searchEmojiTitle: { uz: "🔍 Materiallarni Qidirish", ru: "🔍 Поиск материалов" },
  languageEmoji: { uz: "🌐 Tilni o'zgartirish", ru: "🌐 Изменить язык" },
  partnerEmoji: { uz: "🏪 do'kon sifatida qo'shilish", ru: "🏪 Стать партнёром" },
  accountIdCard: { uz: "🪪 Shahsiy Kabinet", ru: "🪪 Личный Кабинет" },
  accountEmoji: { uz: "👤 Shahsiy kabinet", ru: "👤 Личный кабинет" },
  accountEmojiTitle: { uz: "👤 Shahsiy Kabinet", ru: "👤 Личный Кабинет" },
  infoEmoji: { uz: "📖 Malumotnoma va qo'llanma", ru: "📖 Справка и инструкция" },
  feedbackEmoji: { uz: "📝 Fikr Qoldirish", ru: "📝 Оставить отзыв" },
} as const;

export function matchLegacyMenuButton(text: string, key: keyof typeof legacyReplyLabels): boolean {
  return text === legacyReplyLabels[key].uz || text === legacyReplyLabels[key].ru;
}

export function replyMenuKeyboard(lang: Language): Keyboard {
  return new Keyboard()
    .text(replyLabel("search", lang))
    .text(replyLabel("language", lang))
    .row()
    .text(replyLabel("partner", lang))
    .text(replyLabel("account", lang))
    .row()
    .text(replyLabel("feedback", lang))
    .text(replyLabel("info", lang))
    .resized();
}

export function replyMenuPrompt(lang: Language): string {
  return lang === "ru" ? "Выберите раздел:" : "Bo'limni tanlang:";
}


export function infoText(lang: Language): string {
  if (lang === "ru") {
    return (
      "📖 <b>Arzon Qurilish</b>\n\n" +
      "Платформа сравнения цен на стройматериалы в Хорезмской области.\n" +
      "Данные предоставляются магазинами-партнёрами.\n\n" +
      "🏗 Цемент, кирпич, арматура, плитка, краска и др.\n" +
      "📍 Ургенч, Хива, Хазарасп, Шовот, Гурлен\n\n" +
      "❓ <b>Как пользоваться</b>\n\n" +
      "1. Нажмите «Поиск материалов» и введите название (цемент, арматура…)\n" +
      "2. Сравните цены в разных магазинах Хорезма\n" +
      "3. Позвоните или откройте карту магазина\n" +
      "4. Добавьте в корзину и оформите заказ"
    );
  }
  return (
    "📖 <b>Arzon Qurilish</b>\n\n" +
    "Xorazm viloyatidagi qurilish materiallari bo'yicha narx taqqoslash platformasi.\n" +
    "Ma'lumotlar hamkor do'konlar tomonidan taqdim etiladi.\n\n" +
    "🏗 Sement, g'isht, armatura, plitka, bo'yoq va boshqalar\n" +
    "📍 Urganch, Xiva, Hazorasp, Shovot, Gurlan\n\n" +
    "❓ <b>Qanday foydalanish</b>\n\n" +
    "1. «🔍 Materiallarni Qidirish» tugmasini bosing va nomini yozing (sement, armatura…)\n" +
    "2. Xorazmdagi do'konlardagi narxlarni taqqoslang\n" +
    "3. Do'konga qo'ng'iroq qiling yoki xaritada oching\n" +
    "4. Savatga qo'shing va buyurtma bering"
  );
}

export function searchModePrompt(lang: Language): string {
  return lang === "ru"
    ? "🔍 Введите название материала (например: цемент 500):"
    : "🔍 Material nomini yozing (masalan: sement 500):";
}

export function multiSearchModePrompt(lang: Language): string {
  return lang === "ru"
    ? "📦 Введите список через запятую:\nцемент, арматура 12, плитка"
    : "📦 Ro'yxatni vergul bilan yozing:\nsement, armatura 12, plitka";
}

export function feedbackPrompt(lang: Language): string {
  return lang === "ru"
    ? "📝 Напишите ваш отзыв или предложение:"
    : "📝 Taklif yoki fikringizni yozing:";
}
