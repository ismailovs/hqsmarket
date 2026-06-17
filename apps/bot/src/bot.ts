import type { Context, SessionData } from "./context.js";
import type { Language } from "@arzonqurilish/shared";
import { t } from "@arzonqurilish/shared";
import { Bot, session, InlineKeyboard } from "grammy";
import { config } from "./config.js";
import { languageKeyboard, locationKeyboard, cityKeyboard, handleSearch, handleSearchResultDetail } from "./handlers/search.js";
import {
  sendReplyMenu,
  refreshReplyMenu,
  matchMenuButton,
  handleSearchButton,
  handleAccountButton,
  handleInfoButton,
  handleFeedbackButton,
  handleLanguageButton,
  handleFeedbackSubmit,
} from "./handlers/menu.js";
import {
  startPartnerFlow,
  handlePartnerAccept,
  handlePartnerDecline,
  handlePartnerStep,
  handlePartnerCitySelect,
} from "./handlers/partner.js";
import { replyLabel, replyMenuKeyboard, matchLegacyMenuButton } from "./keyboards/reply-menu.js";
import {
  getUser,
  upsertUser,
  createLead,
  createOrder,
  getUserOrders,
  createComplaint,
  updateOrderStatus,
  getStore,
  getOrder,
} from "./services/user-service.js";
import { isHttpsUrl, miniAppPath } from "./utils/telegram-url.js";

function initialSession(): SessionData {
  return {
    language: "uz",
    awaitingPartnerOferta: false,
    cart: [],
  };
}

export const bot = new Bot<Context>(config.botToken);

bot.use(
  session({
    initial: initialSession,
  })
);

bot.use(async (ctx, next) => {
  if (ctx.from) {
    try {
      const user = await getUser(ctx.from.id);
      ctx.session.user = user ?? undefined;
      if (user?.language) ctx.session.language = user.language as Language;
    } catch (err) {
      console.error("DB error loading user (is Supabase running?):", err);
      // Continue without DB — bot still responds to /start and menu
    }
  }
  await next();
});

bot.command("start", async (ctx) => {
  const lang = ctx.session.language ?? "uz";
  const intro =
    lang === "ru"
      ? `🏗 <b>Arzon Qurilish</b>\n\nПоиск и сравнение цен на стройматериалы в Хорезме.\n\n👇 Нажмите кнопку «Поиск» в меню или кнопку ниже:`
      : `🏗 <b>Arzon Qurilish</b>\n\nXorazm viloyatida qurilish materiallari qidiruvi va narx taqqoslash.\n\n👇 Menyudagi «Qidiruv» tugmasini yoki pastdagi tugmani bosing:`;

  await ctx.reply(intro, { parse_mode: "HTML" });

  if (!ctx.session.user?.language) {
    await ctx.reply(t("chooseLanguage", lang), { reply_markup: languageKeyboard() });
    return;
  }
  if (!ctx.session.user?.city_id && !ctx.session.user?.lat) {
    await ctx.reply(t("shareLocation", lang), {
      reply_markup: locationKeyboard(lang),
    });
    return;
  }
  await refreshReplyMenu(ctx);
});

bot.command("app", async (ctx) => {
  const lang = ctx.session.language ?? "uz";
  const label = lang === "ru" ? "🔍 Открыть поиск" : "🔍 Qidiruvni ochish";
  if (!isHttpsUrl(miniAppPath())) {
    await ctx.reply(
      lang === "ru"
        ? "Mini App доступен после деплоя с HTTPS. Пока используйте кнопки меню в чате."
        : "Mini App HTTPS bilan deploy qilingandan keyin ochiladi. Hozircha chat menyusidan foydalaning."
    );
    return;
  }
  await ctx.reply(
    lang === "ru" ? "Откройте Mini App для поиска:" : "Qidiruv uchun Mini App ni oching:",
    {
      reply_markup: new InlineKeyboard().webApp(label, miniAppPath()),
    }
  );
});

bot.command("search", async (ctx) => {
  await handleSearchButton(ctx);
});

bot.command("menu", async (ctx) => {
  await refreshReplyMenu(ctx);
});

bot.command("partner", async (ctx) => {
  await startPartnerFlow(ctx);
});

bot.callbackQuery(/^lang:(uz|ru)$/, async (ctx) => {
  const lang = ctx.match![1] as Language;
  ctx.session.language = lang;
  if (ctx.from) {
    try {
      await upsertUser(ctx.from.id, { language: lang });
    } catch (err) {
      console.error("DB error saving language:", err);
    }
  }
  await ctx.answerCallbackQuery();
  await ctx.editMessageText(t("chooseLanguage", lang));

  if (ctx.session.user?.city_id || ctx.session.user?.lat) {
    await sendReplyMenu(ctx);
    return;
  }
  await ctx.reply(t("shareLocation", lang), { reply_markup: locationKeyboard(lang) });
});

bot.callbackQuery(/^city:(.+)$/, async (ctx) => {
  const cityId = ctx.match![1]!;
  const lang = ctx.session.language;
  if (ctx.from) {
    await upsertUser(ctx.from.id, { city_id: cityId });
    ctx.session.user = { ...(ctx.session.user ?? {}), city_id: cityId } as typeof ctx.session.user;
  }
  await ctx.answerCallbackQuery({ text: t("locationSaved", lang) });
  await ctx.editMessageText(t("chooseCity", lang));
  await sendReplyMenu(ctx);
});

bot.on("message:location", async (ctx) => {
  const lang = ctx.session.language;
  const { latitude, longitude } = ctx.message.location;
  if (ctx.from) {
    await upsertUser(ctx.from.id, { lat: latitude, lng: longitude });
    ctx.session.user = { ...(ctx.session.user ?? {}), lat: latitude, lng: longitude } as typeof ctx.session.user;
  }
  await ctx.reply(t("locationSaved", lang), {
    reply_markup: replyMenuKeyboard(lang),
  });
  await sendReplyMenu(ctx);
});

bot.hears([replyLabel("chooseCity", "uz"), replyLabel("chooseCity", "ru")], async (ctx) => {
  const lang = ctx.session.language;
  await ctx.reply(t("chooseCity", lang), { reply_markup: await cityKeyboard() });
});

bot.callbackQuery("orders", async (ctx) => {
  const lang = ctx.session.language;
  await ctx.answerCallbackQuery();
  if (!ctx.from) return;

  const orders = await getUserOrders(ctx.from.id);
  if (!orders.length) {
    await ctx.reply(lang === "ru" ? "У вас пока нет заказов." : "Sizda hali buyurtmalar yo'q.");
    return;
  }

  for (const order of orders) {
    const store = order.store as { name: string };
    const statusLabels: Record<string, { uz: string; ru: string }> = {
      new: { uz: "Yangi", ru: "Новый" },
      confirmed: { uz: "Tasdiqlangan", ru: "Подтверждён" },
      ready: { uz: "Tayyor", ru: "Готов" },
      delivered: { uz: "Yetkazilgan", ru: "Доставлен" },
      cancelled: { uz: "Bekor qilingan", ru: "Отменён" },
    };
    const status = statusLabels[order.status]?.[lang] ?? order.status;
    await ctx.reply(
      `#${order.id.slice(0, 8)}\n🏪 ${store.name}\n📦 ${status}\n💰 ${Number(order.total).toLocaleString()} ${lang === "ru" ? "сум" : "so'm"}`
    );
  }
});

bot.callbackQuery("settings", async (ctx) => {
  const lang = ctx.session.language;
  await ctx.answerCallbackQuery();
  await ctx.reply(t("chooseLanguage", lang), { reply_markup: languageKeyboard() });
});

bot.callbackQuery("partner", async (ctx) => {
  await ctx.answerCallbackQuery();
  await startPartnerFlow(ctx);
});

bot.callbackQuery("partner:accept", async (ctx) => {
  await handlePartnerAccept(ctx);
});

bot.callbackQuery("partner:decline", async (ctx) => {
  await handlePartnerDecline(ctx);
});

bot.callbackQuery(/^partner:city:(.+)$/, async (ctx) => {
  await handlePartnerCitySelect(ctx, ctx.match![1]!);
});

bot.callbackQuery(/^call:(.+)$/, async (ctx) => {
  const phone = ctx.match![1]!;
  const lang = ctx.session.language ?? "uz";
  await ctx.answerCallbackQuery();
  await ctx.reply(
    lang === "ru"
      ? `📞 Телефон магазина:\n<b>${phone}</b>\n\nНажмите на номер, чтобы позвонить.`
      : `📞 Do'kon telefoni:\n<b>${phone}</b>\n\nQo'ng'iroq qilish uchun raqamni bosing.`,
    { parse_mode: "HTML" }
  );
});

bot.callbackQuery(/^search:(.+)$/, async (ctx) => {
  const query = decodeURIComponent(ctx.match![1]!);
  await ctx.answerCallbackQuery();
  await handleSearch(ctx, query);
});

bot.callbackQuery(/^item:(.+)$/, async (ctx) => {
  const storeProductId = ctx.match![1]!;
  await ctx.answerCallbackQuery();
  await handleSearchResultDetail(ctx, storeProductId);
});

bot.callbackQuery(/^lead:(.+)$/, async (ctx) => {
  const storeProductId = ctx.match![1]!;
  const lang = ctx.session.language;
  await ctx.answerCallbackQuery();

  const { supabase } = await import("./db.js");
  const { data: sp } = await supabase
    .from("store_products")
    .select("*, product:products(name_uz, name_ru), store:stores(id, name, owner_telegram_id)")
    .eq("id", storeProductId)
    .single();

  if (!sp || !ctx.from) return;

  const product = sp.product as { name_uz: string; name_ru: string };
  const store = sp.store as { id: string; name: string; owner_telegram_id: number | null };
  const productNameStr = lang === "ru" ? product.name_ru : product.name_uz;

  const lead = await createLead({
    telegram_user_id: ctx.from.id,
    store_id: store.id,
    store_product_id: storeProductId,
    product_name: productNameStr,
    phone: ctx.session.user?.phone ?? undefined,
  });

  if (store.owner_telegram_id) {
    await bot.api.sendMessage(
      store.owner_telegram_id,
      `${t("newLeadStore", "uz")}\n📦 ${productNameStr}\n👤 ID: ${ctx.from.id}\n📞 ${ctx.session.user?.phone ?? "—"}`
    );
  }

  await ctx.reply(t("leadSent", lang));
});

bot.callbackQuery(/^cart:(.+)$/, async (ctx) => {
  const storeProductId = ctx.match![1]!;
  const lang = ctx.session.language;
  await ctx.answerCallbackQuery({ text: lang === "ru" ? "Добавлено!" : "Qo'shildi!" });

  const { supabase } = await import("./db.js");
  const { data: sp } = await supabase
    .from("store_products")
    .select("*, product:products(name_uz, name_ru, unit), store:stores(id, name)")
    .eq("id", storeProductId)
    .single();

  if (!sp) return;

  const product = sp.product as { name_uz: string; name_ru: string; unit: string };
  const store = sp.store as { id: string; name: string };

  ctx.session.cart.push({
    store_product_id: storeProductId,
    product_name: lang === "ru" ? product.name_ru : product.name_uz,
    store_id: store.id,
    store_name: store.name,
    unit: product.unit,
    price: Number(sp.price),
    quantity: 1,
  });

  const kb = new InlineKeyboard()
    .text(lang === "ru" ? "✅ Оформить заказ" : "✅ Buyurtma berish", "checkout")
    .text(lang === "ru" ? "🛒 Корзина" : "🛒 Savat", "view_cart");

  await ctx.reply(
    lang === "ru" ? "Товар добавлен в корзину." : "Mahsulot savatga qo'shildi.",
    { reply_markup: kb }
  );
});

bot.callbackQuery("view_cart", async (ctx) => {
  const lang = ctx.session.language;
  await ctx.answerCallbackQuery();
  if (!ctx.session.cart.length) {
    await ctx.reply(lang === "ru" ? "Корзина пуста." : "Savat bo'sh.");
    return;
  }
  let msg = lang === "ru" ? "🛒 Корзина:\n" : "🛒 Savat:\n";
  let total = 0;
  ctx.session.cart.forEach((item, i) => {
    msg += `${i + 1}. ${item.product_name} x${item.quantity} — ${(item.price * item.quantity).toLocaleString()}\n`;
    total += item.price * item.quantity;
  });
  msg += `\n💰 ${total.toLocaleString()} ${lang === "ru" ? "сум" : "so'm"}`;
  const kb = new InlineKeyboard().text(lang === "ru" ? "✅ Оформить" : "✅ Buyurtma", "checkout");
  await ctx.reply(msg, { reply_markup: kb });
});

bot.callbackQuery("checkout", async (ctx) => {
  const lang = ctx.session.language;
  await ctx.answerCallbackQuery();
  if (!ctx.session.cart.length || !ctx.from) {
    await ctx.reply(lang === "ru" ? "Корзина пуста." : "Savat bo'sh.");
    return;
  }

  const storeIds = new Set(ctx.session.cart.map((i) => i.store_id));
  if (storeIds.size > 1) {
    await ctx.reply(
      lang === "ru"
        ? "Заказ возможен только из одного магазина. Очистите корзину."
        : "Buyurtma faqat bitta do'kondan. Savatni tozalang."
    );
    return;
  }

  ctx.session.awaitingCheckout = true;
  await ctx.reply(
    lang === "ru"
      ? "Отправьте номер телефона для заказа:"
      : "Buyurtma uchun telefon raqamingizni yuboring:"
  );
});

bot.callbackQuery(/^report:(.+):(\d+)$/, async (ctx) => {
  const storeProductId = ctx.match![1]!;
  const lang = ctx.session.language;
  await ctx.answerCallbackQuery();

  const { supabase } = await import("./db.js");
  const { data: sp } = await supabase
    .from("store_products")
    .select("store_id")
    .eq("id", storeProductId)
    .single();

  if (!sp || !ctx.from) return;

  await createComplaint({
    telegram_user_id: ctx.from.id,
    store_id: sp.store_id,
    store_product_id: storeProductId,
    message: "Incorrect price or stock reported via bot",
  });

  await ctx.reply(t("reportSubmitted", lang));
});

bot.callbackQuery(/^order:(confirm|reject|ready|deliver|cancel):(.+)$/, async (ctx) => {
  const action = ctx.match![1]!;
  const orderId = ctx.match![2]!;
  const lang = ctx.session.language;

  const statusMap: Record<string, string> = {
    confirm: "confirmed",
    reject: "cancelled",
    ready: "ready",
    deliver: "delivered",
    cancel: "cancelled",
  };

  const order = await updateOrderStatus(orderId, statusMap[action]!);
  await ctx.answerCallbackQuery();

  const notifyKeys: Record<string, "orderConfirmed" | "orderReady" | "orderDelivered" | "orderCancelled"> = {
    confirmed: "orderConfirmed",
    ready: "orderReady",
    delivered: "orderDelivered",
    cancelled: "orderCancelled",
  };

  const msgKey = notifyKeys[statusMap[action]!];
  if (msgKey && order.telegram_user_id) {
    await bot.api.sendMessage(order.telegram_user_id, t(msgKey, lang));
  }

  await ctx.editMessageText(
    `${ctx.callbackQuery.message?.text}\n\n✅ ${statusMap[action]?.toUpperCase()}`
  );
});

bot.on("message:text", async (ctx) => {
  const lang = ctx.session.language ?? "uz";
  const text = ctx.message.text.trim();

  if (text.startsWith("/")) return;

  // Reply Keyboard menu buttons
  if (
    matchMenuButton(text, "search") ||
    matchLegacyMenuButton(text, "searchEmoji") ||
    matchLegacyMenuButton(text, "searchEmojiTitle") ||
    matchLegacyMenuButton(text, "searchOld") ||
    matchLegacyMenuButton(text, "searchTitle")
  ) {
    await handleSearchButton(ctx);
    return;
  }
  if (
    matchMenuButton(text, "account") ||
    matchLegacyMenuButton(text, "accountCyrillic") ||
    matchLegacyMenuButton(text, "accountOld") ||
    matchLegacyMenuButton(text, "accountPrev") ||
    matchLegacyMenuButton(text, "accountEmoji") ||
    matchLegacyMenuButton(text, "accountEmojiTitle") ||
    matchLegacyMenuButton(text, "accountIdCard")
  ) {
    await handleAccountButton(ctx);
    return;
  }
  if (
    matchMenuButton(text, "info") ||
    matchLegacyMenuButton(text, "howToUse") ||
    matchLegacyMenuButton(text, "infoOld") ||
    matchLegacyMenuButton(text, "infoMerged") ||
    matchLegacyMenuButton(text, "infoPrev") ||
    matchLegacyMenuButton(text, "infoEmoji")
  ) {
    await handleInfoButton(ctx);
    return;
  }
  if (
    matchMenuButton(text, "feedback") ||
    matchLegacyMenuButton(text, "feedbackOld") ||
    matchLegacyMenuButton(text, "feedbackPrev") ||
    matchLegacyMenuButton(text, "feedbackEmoji")
  ) {
    await handleFeedbackButton(ctx);
    return;
  }
  if (
    matchMenuButton(text, "language") ||
    matchLegacyMenuButton(text, "languageOld") ||
    matchLegacyMenuButton(text, "languagePrev") ||
    matchLegacyMenuButton(text, "languageEmoji")
  ) {
    await handleLanguageButton(ctx);
    return;
  }
  if (
    matchMenuButton(text, "partner") ||
    matchLegacyMenuButton(text, "partnerPrev") ||
    matchLegacyMenuButton(text, "partnerEmoji")
  ) {
    await startPartnerFlow(ctx);
    return;
  }

  if (ctx.session.partnerApplication?.step && ctx.session.partnerApplication.step !== "city") {
    await handlePartnerStep(ctx, text);
    return;
  }

  if (ctx.session.awaitingFeedback) {
    await handleFeedbackSubmit(ctx, text);
    for (const adminId of config.superAdminTelegramIds) {
      await bot.api
        .sendMessage(adminId, `📝 Yangi fikr:\n${text}\n👤 TG: ${ctx.from?.id ?? "?"}`)
        .catch(() => {});
    }
    return;
  }

  if (ctx.session.awaitingCheckout && ctx.from) {
    ctx.session.awaitingCheckout = false;
    const phone = text.match(/\+?\d{9,13}/)?.[0] ?? text;
    const storeId = ctx.session.cart[0]!.store_id;

    try {
      const order = await createOrder({
        telegram_user_id: ctx.from.id,
        store_id: storeId,
        delivery_type: "pickup",
        phone,
        items: ctx.session.cart.map((i) => ({
          store_product_id: i.store_product_id,
          quantity: i.quantity,
        })),
      });

      const store = await getStore(storeId);
      if (store.owner_telegram_id) {
        const kb = new InlineKeyboard()
          .text("✅ Tasdiqlash", `order:confirm:${order.id}`)
          .text("❌ Rad etish", `order:reject:${order.id}`)
          .row()
          .text("📦 Tayyor", `order:ready:${order.id}`)
          .text("🚚 Yetkazildi", `order:deliver:${order.id}`);

        await bot.api.sendMessage(
          store.owner_telegram_id,
          `${t("newOrderStore", "uz")}\n#${order.id.slice(0, 8)}\n💰 ${Number(order.total).toLocaleString()} so'm\n📞 ${phone}`,
          { reply_markup: kb }
        );
      }

      ctx.session.cart = [];
      await ctx.reply(t("orderPlaced", lang), { reply_markup: replyMenuKeyboard(lang) });
    } catch {
      await ctx.reply(lang === "ru" ? "Ошибка при создании заказа." : "Buyurtma yaratishda xatolik.", {
        reply_markup: replyMenuKeyboard(lang),
      });
    }
    return;
  }

  if (ctx.session.awaitingSearch) {
    ctx.session.awaitingSearch = false;
    await handleSearch(ctx, text);
    return;
  }

  await handleSearch(ctx, text);
});

bot.catch(async (err) => {
  console.error("Bot error:", err.error ?? err);
  const ctx = err.ctx;
  if (ctx?.chat?.id) {
    const lang = ctx.session?.language ?? "uz";
    try {
      await ctx.reply(
        lang === "ru"
          ? "⚠️ Не удалось выполнить действие. Попробуйте ещё раз."
          : "⚠️ Amalni bajarib bo'lmadi. Qayta urinib ko'ring."
      );
    } catch {
      // ignore
    }
  }
});
