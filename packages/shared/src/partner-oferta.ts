import type { Language } from "./types.js";

/** Bump when oferta text changes — stored on each application. */
export const PARTNER_OFERTA_VERSION = "2026-06-14";

const PLATFORM_NAME_UZ = "Arzon Qurilish";
const PLATFORM_NAME_RU = "Arzon Qurilish";

export function partnerOfertaTitle(lang: Language): string {
  return lang === "ru"
    ? `Публичная оферта для магазинов-партнёров «${PLATFORM_NAME_RU}»`
    : `«${PLATFORM_NAME_UZ}» platformasiga do'kon-hamkor sifatida qo'shilish bo'yicha ommaviy oferta`;
}

export function partnerOfertaIntro(lang: Language): string {
  return lang === "ru"
    ? `Перед подачей заявки ознакомьтесь с офертой. Нажимая «Согласен», вы принимаете условия полностью.\n\nНиже — первые 10 строк. Полный текст — по кнопке «Полный текст оферты».`
    : `Arizani yuborishdan oldin oferta bilan tanishing. «Roziman» tugmasi shartlarni to'liq qabul qilishni anglatadi.\n\nQuyida dastlabki 10 qator. To'liq matn — «Oferta to'liq matni» tugmasida.`;
}

export function partnerOfertaFullText(lang: Language): string {
  if (lang === "ru") return PARTNER_OFERTA_RU;
  return PARTNER_OFERTA_UZ;
}

/** First N lines of oferta for bot preview (full text on /oferta). */
export function partnerOfertaPreviewText(lang: Language, maxLines = 10): string {
  return partnerOfertaFullText(lang).split("\n").slice(0, maxLines).join("\n").trim();
}

/** Split long text for Telegram (max ~4000 chars per message). */
export function splitTelegramMessages(text: string, maxLen = 3900): string[] {
  if (text.length <= maxLen) return [text];

  const chunks: string[] = [];
  let rest = text;

  while (rest.length > maxLen) {
    let cut = rest.lastIndexOf("\n\n", maxLen);
    if (cut < maxLen * 0.5) cut = rest.lastIndexOf("\n", maxLen);
    if (cut < maxLen * 0.5) cut = maxLen;
    chunks.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }

  if (rest) chunks.push(rest);
  return chunks;
}

const PARTNER_OFERTA_UZ = `«${PLATFORM_NAME_UZ}» PLATFORMASIGA DO'KON-HAMKOR SIFATIDA QO'SHILISH BO'YICHA OMMAVIY OFERTA
Oferta versiyasi: ${PARTNER_OFERTA_VERSION}
Amaldagi qonunchilik: O'zbekiston Respublikasi

1. UMUMIY QOIDALAR

1.1. Ushbu hujjat O'zbekiston Respublikasi Fuqarolik kodeksining 370-moddasi asosida ommaviy oferta hisoblanadi va «${PLATFORM_NAME_UZ}» platformasi (keyingi o'rinlarda — Platforma) Operatori bilan qurilish materiallari do'koni (keyingi o'rinlarda — Hamkor do'kon) o'rtasidagi hamkorlik munosabatlarini tartibga soladi.

1.2. Platforma — Telegram bot va veb-ilova orqali ishlaydigan ma'lumot va aloqa vositasi bo'lib, iste'molchilarga qurilish materiallari bo'yicha narxlar va mavjudlikni taqqoslash imkonini beradi. Platforma mustaqil sotuvchi emas; buyurtma va to'lov, agar boshqacha kelishilmagan bo'lsa, bevosita Hamkor do'kon bilan amalga oshiriladi.

1.3. Ofertani qabul qilish — Hamkor do'konning Platformada ro'yxatdan o'tish arizasini yuborishi va «Roziman» tugmasini bosishi orqali amalga oshiriladi. Ariza Operator tomonidan tasdiqlangandan so'ng hamkorlik shartnomasi tuzilgan hisoblanadi.

1.4. Platformadan foydalanish O'zbekiston Respublikasining amaldagi qonunlariga, jumladan:
• «Elektron tijorat to'g'risida»gi O'RQ-764;
• «Iste'molchilar huquqlarini himoya qilish to'g'risida»gi O'RQ-615;
• «Shaxsga doir ma'lumotlar to'g'risida»gi O'RQ-547 (yangi tahrir — O'RQ-739);
• «Raqamli platformalar faoliyati to'g'risida»gi O'RQ-809 (2025)
normalariga muvofiq amalga oshiriladi.

2. ATAMALAR

2.1. Operator — Platformani yurituvchi yuridik yoki jismoniy shaxs (texnik va ma'muriy qo'llab-quvvatlovchi).
2.2. Hamkor do'kon — qurilish materiallari savdosi bilan shug'ullanuvchi, Platformada ro'yxatdan o'tgan subyekt.
2.3. Foydalanuvchi — Platformadan qidiruv va buyurtma berish maqsadida foydalanuvchi.
2.4. Kontent — narxlar, mahsulot nomlari, qoldiqlar, rasmlar, manzil va boshqa ma'lumotlar.

3. OFERTA PREDMETI

3.1. Operator Hamkor dokonga Platformada do'kon profili yaratish, mahsulot/narx ma'lumotlarini joylashtirish va Foydalanuvchilardan buyurtma/so'rov olish imkonini beradi.

3.2. Hamkor do'kon o'zi taqdim etgan ma'lumotlarning to'g'riligi, dolzarbligi va qonuniyligi uchun to'liq javobgar bo'ladi.

4. RO'YXATDAN O'TISH TARTIBI

4.1. Hamkor do'kon ushbu Ofertani o'qib chiqadi va qabul qiladi.
4.2. Ariza quyidagi ma'lumotlarni o'z ichiga oladi: do'kon nomi, manzil, telefon, shahar.
4.3. Operator arizani 10 (o'n) ish kuni ichida ko'rib chiqadi. Rad etish sabablari Hamkor dokonga bildiriladi.
4.4. Tasdiqlangandan so'ng Hamkor dokonga API kalit va admin panelga kirish ma'lumotlari beriladi.

5. HAMKOR DO'KON MAJBURIYATLARI

5.1. Faqat qonuniy ravishda sotish huquqiga ega bo'lgan mahsulotlar haqida ma'lumot joylashtirish.
5.2. Narx, o'lchov birligi, qoldiq, sifat va boshqa ma'lumotlarni haftada kamida bir marta yoki o'zgarishi bilanoq yangilab turish.
5.3. Foydalanuvchi buyurtma va so'rovlariga o'z vaqtida (ish vaqtida 24 soat ichida) javob berish.
5.4. Sotuv, kafolat, qaytarish va yetkazib berish bo'yicha O'zbekiston qonunchiligi talablariga rioya qilish.
5.5. Boshqa do'konlar yoki uchinchi shaxslarning huquqlarini buzuvchi, yolg'on yoki chalg'ituvchi ma'lumot joylashtirmaslik.
5.6. Shaxsga doir ma'lumotlarni faqat qonunda nazarda tutilgan hollarda va tegishli rozilik/asos bilan qayta ishlash.

6. OPERATOR MAJBURIYATLARI

6.1. Platformaning texnik ishlashini ta'minlash (rejalashtirilgan profilaktika bundan mustasno).
6.2. Hamkor do'kondan olingan ma'lumotlarni faqat Platforma maqsadlarida saqlash va qayta ishlash.
6.3. Hamkor do'konning qonuniy huquq va manfaatlarini hurmat qilish.

7. NARXLAR VA TO'LOV

7.1. Platformada ro'yxatdan o'tish va ma'lumot joylashtirish boshlang'ich bosqichda bepul bo'lishi mumkin. Operator keyinchalik xizmat haqi jadvalini alohida e'lon qilish huquqini saqlab qoladi; o'zgarishlar kamida 10 kalendar kun oldin bildiriladi.

7.2. Foydalanuvchi to'lovlari, agar kelishuv bo'lmasa, bevosita Hamkor do'kon hisobiga amalga oshiriladi.

8. SHAXSIY MA'LUMOTLAR

8.1. Hamkor do'kon taqdim etgan ma'lumotlar O'RQ-547 (O'RQ-739) talablariga muvofiq qayta ishlanadi.
8.2. Ma'lumotlar uchinchi shaxslarga faqat qonunda ruxsat etilgan hollarda beriladi.

9. JAVOBGARLIK

9.1. Operator Hamkor do'kon va Foydalanuvchi o'rtasidagi bitimlar bo'yicha tomon emas; mahsulot sifati va yetkazib berish uchun javobgarlik Hamkor dokonda qoladi.
9.2. Platformaning ishlamasligi natijasida yetkazilgan zarar Operator tomonidan faqat qonunchilikda nazarda tutilgan hajmda qoplanadi.

10. NIZOLARNI HAL QILISH

10.1. Nizolar muzokara yo'li bilan hal etiladi.
10.2. Kelishuv bo'lmasa, nizo O'zbekiston Respublikasi sudlarida, Operator yuridik manzili bo'yicha ko'rib chiqiladi.

11. YAKUNIY QOIDALAR

11.1. Operator Ofertaga o'zgartirish kiritishi mumkin. Yangi versiya Platformada e'lon qilinadi; davom etish yangi versiyani qabul qilish hisoblanadi.
11.2. Hamkor do'kon Ofertani buzgan taqdirda Operator ro'yxatdan o'tishni to'xtatish yoki bekor qilish huquqiga ega.

Oferta qabul qilingan sana va versiya Platforma ma'lumotlar bazasida saqlanadi.`;

const PARTNER_OFERTA_RU = `ПУБЛИЧНАЯ ОФЕРТА ДЛЯ МАГАЗИНОВ-ПАРТНЁРОВ ПЛАТФОРМЫ «${PLATFORM_NAME_RU}»
Версия оферты: ${PARTNER_OFERTA_VERSION}
Применимое право: Республика Узбекистан

1. ОБЩИЕ ПОЛОЖЕНИЯ

1.1. Настоящий документ является публичной офертой в смысле ст. 370 Гражданского кодекса Республики Узбекистан и регулирует отношения между Оператором платформы «${PLATFORM_NAME_RU}» (далее — Платформа) и магазином строительных материалов (далее — Партнёрский магазин).

1.2. Платформа — информационный сервис (Telegram-бот и веб-приложение) для сравнения цен и наличия строительных материалов. Платформа не является продавцом; оплата и исполнение заказа, если иное не согласовано, осуществляются напрямую с Партнёрским магазином.

1.3. Акцепт оферты — отправка заявки на регистрацию и нажатие кнопки «Согласен». Договор считается заключённым после одобрения заявки Оператором.

1.4. Использование Платформы регулируется законами РУз, включая ЗРУ-764 «Об электронной коммерции», ЗРУ-615 «О защите прав потребителей», ЗРУ-547/739 «О персональных данных», ЗРУ-809 (2025) «О деятельности цифровых платформ».

2. ПРЕДМЕТ ОФЕРТЫ

2.1. Оператор предоставляет Партнёрскому магазину размещение профиля, прайс-листа и получение заказов/запросов от пользователей.

2.2. Партнёрский магазин несёт полную ответственность за достоверность, актуальность и законность размещаемой информации.

3. РЕГИСТРАЦИЯ

3.1. Партнёрский магазин ознакомляется и принимает оферту.
3.2. Заявка содержит: название, адрес, телефон, город.
3.3. Оператор рассматривает заявку в течение 10 рабочих дней.
3.4. После одобрения выдаются API-ключ и доступ в панель администратора.

4. ОБЯЗАННОСТИ ПАРТНЁРА

4.1. Размещать только законную продукцию.
4.2. Своевременно обновлять цены и остатки.
4.3. Отвечать на заказы и запросы пользователей в разумный срок (в рабочее время — в течение 24 часов).
4.4. Соблюдать законодательство о продаже, гарантии, возврате и доставке.
4.5. Не размещать ложную или вводящую в заблуждение информацию.

5. ОБЯЗАННОСТИ ОПЕРАТОРА

5.1. Обеспечивать техническую работоспособность Платформы.
5.2. Обрабатывать данные только в целях функционирования Платформы.

6. ОПЛАТА

6.1. На начальном этапе размещение может быть бесплатным. Оператор вправе ввести тарифы с уведомлением не менее чем за 10 календарных дней.

7. ПЕРСОНАЛЬНЫЕ ДАННЫЕ

7.1. Обработка данных осуществляется в соответствии с ЗРУ-547/739.

8. ОТВЕТСТВЕННОСТЬ

8.1. Оператор не является стороной сделки между Партнёром и пользователем.

9. РАЗРЕШЕНИЕ СПОРОВ

9.1. Споры разрешаются путём переговоров, при недостижении согласия — в судах Республики Узбекистан.

10. ЗАКЛЮЧИТЕЛЬНЫЕ ПОЛОЖЕНИЯ

10.1. Оператор вправе изменять оферту; новая версия публикуется на Платформе.

Дата и версия принятия оферты сохраняются в базе данных Платформы.`;

export function partnerAcceptLabel(lang: Language): string {
  return lang === "ru" ? "✅ Прочитал(а) и согласен(на)" : "✅ O'qidim va roziman";
}

export function partnerDeclineLabel(lang: Language): string {
  return lang === "ru" ? "❌ Отмена" : "❌ Bekor qilish";
}

export function partnerOfertaLinkLabel(lang: Language): string {
  return lang === "ru" ? "📄 Полный текст оферты" : "📄 Oferta to'liq matni";
}

export function storeApprovedMessage(
  lang: Language,
  opts: { storeName: string; apiKey: string; adminUrl: string }
): string {
  if (lang === "ru") {
    return (
      `✅ <b>Ваш магазин одобрен!</b>\n\n` +
      `🏪 ${opts.storeName}\n` +
      `🔑 API key: <code>${opts.apiKey}</code>\n` +
      `📋 Панель: ${opts.adminUrl}\n\n` +
      `Загрузите прайс-лист через CSV или Partner API.`
    );
  }
  return (
    `✅ <b>Do'koningiz tasdiqlandi!</b>\n\n` +
    `🏪 ${opts.storeName}\n` +
    `🔑 API key: <code>${opts.apiKey}</code>\n` +
    `📋 Admin panel: ${opts.adminUrl}\n\n` +
    `Narxlar ro'yxatini CSV yoki Partner API orqali yuklang.`
  );
}

export function adminNewApplicationMessage(opts: {
  ownerTelegramId: number;
  ofertaVersion: string;
  shopName: string;
  organizationName: string;
  address: string;
  landmark: string;
  contactPerson: string;
  phone: string;
  cityName: string;
}): string {
  return (
    `🏪 <b>Yangi do'kon arizasi</b>\n\n` +
    `🏪 Shop name: ${opts.shopName}\n` +
    `🏢 Organization: ${opts.organizationName}\n` +
    `📍 Manzil: ${opts.address}\n` +
    `🧭 Mo'ljal: ${opts.landmark}\n` +
    `🧑 Mas'ul: ${opts.contactPerson}\n` +
    `📞 Tel: ${opts.phone}\n` +
    `🏙 Shahar: ${opts.cityName}\n\n` +
    `👤 TG: ${opts.ownerTelegramId}\n` +
    `📜 Oferta: ${opts.ofertaVersion}`
  );
}
