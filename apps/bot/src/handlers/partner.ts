import { InlineKeyboard } from "grammy";
import {
  PARTNER_OFERTA_VERSION,
  adminNewApplicationMessage,
  partnerAcceptLabel,
  partnerDeclineLabel,
  partnerOfertaIntro,
  partnerOfertaLinkLabel,
  partnerOfertaPreviewText,
  partnerOfertaTitle,
  t,
} from "@arzonqurilish/shared";
import type { Context, PartnerApplicationStep } from "../context.js";
import { config } from "../config.js";
import { replyMenuKeyboard } from "../keyboards/reply-menu.js";
import { getCities, submitStoreApplication } from "../services/user-service.js";

function ofertaPageUrl(): string {
  return `${config.webAppUrl.replace(/\/$/, "")}/oferta`;
}

export function partnerOfertaKeyboard(lang: "uz" | "ru") {
  return new InlineKeyboard()
    .url(partnerOfertaLinkLabel(lang), ofertaPageUrl())
    .row()
    .text(partnerAcceptLabel(lang), "partner:accept")
    .text(partnerDeclineLabel(lang), "partner:decline");
}

export function clearPartnerWizard(ctx: Context) {
  ctx.session.partnerApplication = undefined;
  ctx.session.awaitingPartnerOferta = false;
}

function resetPartnerSession(ctx: Context) {
  clearPartnerWizard(ctx);
  ctx.session.awaitingSearch = false;
  ctx.session.awaitingMultiSearch = false;
  ctx.session.awaitingFeedback = false;
}

const STEP_PROMPT: Record<PartnerApplicationStep, "partnerStepShopName" | "partnerStepOrganization" | "partnerStepAddress" | "partnerStepLandmark" | "partnerStepContact" | "partnerStepPhone" | "partnerStepCity"> = {
  shop_name: "partnerStepShopName",
  organization_name: "partnerStepOrganization",
  address: "partnerStepAddress",
  landmark: "partnerStepLandmark",
  contact_person: "partnerStepContact",
  phone: "partnerStepPhone",
  city: "partnerStepCity",
};

const NEXT_STEP: Partial<Record<PartnerApplicationStep, PartnerApplicationStep>> = {
  shop_name: "organization_name",
  organization_name: "address",
  address: "landmark",
  landmark: "contact_person",
  contact_person: "phone",
  phone: "city",
};

function normalizePhone(input: string): string | null {
  const compact = input.replace(/[\s-]/g, "");
  const match = compact.match(/^\+998\d{9}$/);
  if (match) return match[0];

  const digits = input.replace(/\D/g, "");
  if (digits.startsWith("998") && digits.length === 12) return `+${digits}`;
  if (digits.length === 9) return `+998${digits}`;
  return null;
}

async function partnerCityKeyboard() {
  const cities = await getCities();
  const kb = new InlineKeyboard();
  cities.forEach((city, i) => {
    if (i > 0 && i % 2 === 0) kb.row();
    kb.text(city.name_uz, `partner:city:${city.id}`);
  });
  return kb;
}

async function askPartnerStep(ctx: Context, step: PartnerApplicationStep) {
  const lang = ctx.session.language ?? "uz";
  const prompt = t(STEP_PROMPT[step], lang);

  if (step === "city") {
    await ctx.reply(prompt, {
      parse_mode: "HTML",
      reply_markup: await partnerCityKeyboard(),
    });
    return;
  }

  await ctx.reply(prompt, {
    parse_mode: "HTML",
    reply_markup: replyMenuKeyboard(lang),
  });
}

export async function startPartnerFlow(ctx: Context) {
  const lang = ctx.session.language ?? "uz";
  resetPartnerSession(ctx);
  ctx.session.awaitingPartnerOferta = true;

  const preview = partnerOfertaPreviewText(lang, 10);
  const footer =
    lang === "ru"
      ? "После прочтения нажмите «Согласен», чтобы отправить заявку."
      : "O'qib bo'lgach, ariza yuborish uchun «Roziman» tugmasini bosing.";

  await ctx.reply(
    `📜 <b>${partnerOfertaTitle(lang)}</b>\n\n${partnerOfertaIntro(lang)}\n\n${preview}\n\n${footer}`,
    {
      parse_mode: "HTML",
      reply_markup: partnerOfertaKeyboard(lang),
    }
  );
}

export async function handlePartnerAccept(ctx: Context) {
  const lang = ctx.session.language ?? "uz";
  await ctx.answerCallbackQuery();

  if (!ctx.session.awaitingPartnerOferta) {
    await ctx.reply(
      lang === "ru" ? "Начните с команды /partner" : "Avval /partner buyrug'ini yuboring.",
      { reply_markup: replyMenuKeyboard(lang) }
    );
    return;
  }

  ctx.session.awaitingPartnerOferta = false;
  ctx.session.partnerApplication = { step: "shop_name" };

  await ctx.reply(t("partnerInstructions", lang), { reply_markup: replyMenuKeyboard(lang) });
  await askPartnerStep(ctx, "shop_name");
}

export async function handlePartnerDecline(ctx: Context) {
  const lang = ctx.session.language ?? "uz";
  await ctx.answerCallbackQuery();
  resetPartnerSession(ctx);

  await ctx.reply(
    lang === "ru"
      ? "Регистрация отменена. Вы можете вернуться позже через /partner."
      : "Ro'yxatdan o'tish bekor qilindi. Keyinroq /partner orqali qaytishingiz mumkin.",
    { reply_markup: replyMenuKeyboard(lang) }
  );
}

export async function handlePartnerStep(ctx: Context, text: string) {
  const lang = ctx.session.language ?? "uz";
  const draft = ctx.session.partnerApplication;
  if (!draft || !ctx.from) return;

  const value = text.trim();
  if (!value) return;

  if (draft.step === "city") {
    await ctx.reply(t("partnerStepCity", lang), {
      parse_mode: "HTML",
      reply_markup: await partnerCityKeyboard(),
    });
    return;
  }

  if (draft.step === "phone") {
    const phone = normalizePhone(value);
    if (!phone) {
      await ctx.reply(t("partnerInvalidPhone", lang), { reply_markup: replyMenuKeyboard(lang) });
      return;
    }
    draft.phone = phone;
  } else {
    draft[draft.step] = value;
  }

  const next = NEXT_STEP[draft.step];
  if (!next) return;

  draft.step = next;
  await askPartnerStep(ctx, next);
}

export async function handlePartnerCitySelect(ctx: Context, cityId: string) {
  const lang = ctx.session.language ?? "uz";
  const draft = ctx.session.partnerApplication;
  if (!draft || draft.step !== "city" || !ctx.from) {
    await ctx.answerCallbackQuery();
    return;
  }

  const cities = await getCities();
  const city = cities.find((c) => c.id === cityId);
  if (!city) {
    await ctx.answerCallbackQuery(
      lang === "ru" ? "Город не найден" : "Shahar topilmadi"
    );
    return;
  }

  await ctx.answerCallbackQuery();

  const shopName = draft.shop_name?.trim();
  if (!shopName || !draft.organization_name || !draft.address || !draft.landmark || !draft.contact_person || !draft.phone) {
    await ctx.reply(
      lang === "ru" ? "Заявка неполная. Начните с /partner." : "Ariza to'liq emas. /partner bilan qayta boshlang.",
      { reply_markup: replyMenuKeyboard(lang) }
    );
    clearPartnerWizard(ctx);
    return;
  }

  clearPartnerWizard(ctx);

  await submitStoreApplication({
    name: shopName,
    shop_name: shopName,
    organization_name: draft.organization_name,
    address: draft.address,
    landmark: draft.landmark,
    contact_person: draft.contact_person,
    phone: draft.phone,
    city_id: cityId,
    owner_telegram_id: ctx.from.id,
    oferta_version: PARTNER_OFERTA_VERSION,
    oferta_accepted_at: new Date().toISOString(),
  });

  for (const adminId of config.superAdminTelegramIds) {
    await ctx.api
      .sendMessage(
        adminId,
        adminNewApplicationMessage({
          shopName,
          organizationName: draft.organization_name,
          address: draft.address,
          landmark: draft.landmark,
          contactPerson: draft.contact_person,
          phone: draft.phone,
          cityName: city.name_uz,
          ownerTelegramId: ctx.from.id,
          ofertaVersion: PARTNER_OFERTA_VERSION,
        }),
        { parse_mode: "HTML" }
      )
      .catch(() => {});
  }

  await ctx.reply(t("partnerSubmitted", lang), { reply_markup: replyMenuKeyboard(lang) });
}
