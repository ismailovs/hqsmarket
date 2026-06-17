import { t } from "@arzonqurilish/shared";
import type { Context } from "../context.js";
import {
  replyMenuKeyboard,
  replyMenuPrompt,
  infoText,
  searchModePrompt,
  multiSearchModePrompt,
  feedbackPrompt,
  replyLabel,
  type ReplyLabelKey,
} from "../keyboards/reply-menu.js";
import { languageKeyboard } from "./search.js";
import { clearPartnerWizard } from "./partner.js";
import { getUserOrders, getOwnedStores, getPendingStoreApplication } from "../services/user-service.js";
import { InlineKeyboard } from "grammy";
import { isHttpsUrl, miniAppPath, storeAdminPath } from "../utils/telegram-url.js";

export async function sendReplyMenu(ctx: Context, text?: string) {
  const lang = ctx.session.language ?? "uz";
  await ctx.reply(text ?? replyMenuPrompt(lang), {
    reply_markup: replyMenuKeyboard(lang),
  });
}

/** Clears cached Telegram buttons, then shows the current menu. Use on /start and /menu. */
export async function refreshReplyMenu(ctx: Context, text?: string) {
  const lang = ctx.session.language ?? "uz";
  const prompt = text ?? replyMenuPrompt(lang);
  await ctx.reply(prompt, { reply_markup: { remove_keyboard: true } });
  await ctx.reply(prompt, { reply_markup: replyMenuKeyboard(lang) });
}

export async function handleSearchButton(ctx: Context) {
  const lang = ctx.session.language ?? "uz";
  ctx.session.awaitingSearch = true;
  ctx.session.awaitingMultiSearch = false;
  ctx.session.awaitingFeedback = false;
  clearPartnerWizard(ctx);
  await ctx.reply(searchModePrompt(lang), { reply_markup: replyMenuKeyboard(lang) });
}

export async function handleMultiSearchButton(ctx: Context) {
  const lang = ctx.session.language ?? "uz";
  ctx.session.awaitingMultiSearch = true;
  ctx.session.awaitingSearch = false;
  ctx.session.awaitingFeedback = false;
  await ctx.reply(multiSearchModePrompt(lang), { reply_markup: replyMenuKeyboard(lang) });
}

export async function handleAccountButton(ctx: Context) {
  const lang = ctx.session.language ?? "uz";
  if (!ctx.from) return;

  const user = ctx.session.user;
  let msg =
    lang === "ru"
      ? `🧑 <b>Аккаунт</b>\n\nID: ${ctx.from.id}`
      : `🧑 <b>Шахсий кабинет</b>\n\nID: ${ctx.from.id}`;

  if (user?.city_id) {
    msg += lang === "ru" ? "\n📍 Город выбран" : "\n📍 Shahar tanlangan";
  }
  if (user?.phone) msg += `\n📞 ${user.phone}`;

  const orders = await getUserOrders(ctx.from.id);
  msg +=
    lang === "ru"
      ? `\n\n📦 Заказов: ${orders.length}`
      : `\n\n📦 Buyurtmalar: ${orders.length}`;

  if (orders.length > 0) {
    const latest = orders[0]!;
    const store = latest.store as { name: string };
    msg += lang === "ru"
      ? `\nПоследний: ${store.name} — ${Number(latest.total).toLocaleString()} сум`
      : `\nOxirgisi: ${store.name} — ${Number(latest.total).toLocaleString()} so'm`;
  }

  const ownedStores = await getOwnedStores(ctx.from.id).catch(() => []);
  const ownedStore = ownedStores.find((s) => s.status === "approved" && s.api_key);

  if (ownedStore) {
    msg += `\n${t("storeOwnerLine", lang, { name: ownedStore.name })}`;
    if (!ownedStore.is_active) {
      msg += `\n${t("storePausedLine", lang)}`;
    }
  } else {
    const pendingApp = await getPendingStoreApplication(ctx.from.id).catch(() => null);
    if (pendingApp) {
      msg += `\n${t("storeApplicationPending", lang, {
        name: pendingApp.shop_name ?? pendingApp.name,
      })}`;
    }
  }

  const kb = new InlineKeyboard().text(t("myOrders", lang), "orders");

  if (ownedStore?.api_key) {
    const adminUrl = storeAdminPath(ownedStore.id, ownedStore.api_key);
    if (isHttpsUrl(adminUrl)) {
      kb.row().url(t("storePanelButton", lang), adminUrl);
    } else {
      msg += `\n\n${t("storePanelLocalHint", lang, { url: adminUrl })}`;
    }
  }

  if (isHttpsUrl(miniAppPath())) {
    kb.row().webApp(
      lang === "ru" ? "📱 Открыть Mini App" : "📱 Mini App ochish",
      `${miniAppPath()}?tab=profile`
    );
  }

  await ctx.reply(msg, { parse_mode: "HTML", reply_markup: kb });
  await sendReplyMenu(ctx);
}

export async function handleInfoButton(ctx: Context) {
  const lang = ctx.session.language ?? "uz";
  await ctx.reply(infoText(lang), {
    parse_mode: "HTML",
    reply_markup: replyMenuKeyboard(lang),
  });
}

export async function handleFeedbackButton(ctx: Context) {
  const lang = ctx.session.language ?? "uz";
  ctx.session.awaitingFeedback = true;
  ctx.session.awaitingSearch = false;
  ctx.session.awaitingMultiSearch = false;
  await ctx.reply(feedbackPrompt(lang), { reply_markup: replyMenuKeyboard(lang) });
}

export async function handleLanguageButton(ctx: Context) {
  const lang = ctx.session.language ?? "uz";
  await ctx.reply(t("chooseLanguage", lang), {
    reply_markup: languageKeyboard(),
  });
}

/** Match menu button regardless of current language */
export function matchMenuButton(text: string, key: ReplyLabelKey): boolean {
  return text === replyLabel(key, "uz") || text === replyLabel(key, "ru");
}

export async function handleFeedbackSubmit(ctx: Context, text: string) {
  const lang = ctx.session.language ?? "uz";
  ctx.session.awaitingFeedback = false;

  if (ctx.from) {
    const { createComplaint } = await import("../services/user-service.js");
    await createComplaint({
      telegram_user_id: ctx.from.id,
      store_id: "66666666-6666-6666-6666-666666666601",
      message: text,
    }).catch(() => {});
  }

  await ctx.reply(t("reportSubmitted", lang), { reply_markup: replyMenuKeyboard(lang) });
}
