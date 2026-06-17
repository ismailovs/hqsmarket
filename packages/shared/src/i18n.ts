import type { Language } from "./types.js";

type Messages = Record<string, { uz: string; ru: string }>;

const messages: Messages = {
  welcome: {
    uz: "🏗 Arzon Qurilish botiga xush kelibsiz!\nQurilish materiallarini qidiring va narxlarni taqqoslang.",
    ru: "🏗 Добро пожаловать в Arzon Qurilish!\nИщите стройматериалы и сравнивайте цены.",
  },
  chooseLanguage: {
    uz: "Tilni tanlang:",
    ru: "Выберите язык:",
  },
  chooseCity: {
    uz: "Shaharni tanlang:",
    ru: "Выберите город:",
  },
  shareLocation: {
    uz: "Joylashuvingizni yuboring yoki shaharni tanlang:",
    ru: "Отправьте местоположение или выберите город:",
  },
  locationSaved: {
    uz: "✅ Joylashuv saqlandi!",
    ru: "✅ Местоположение сохранено!",
  },
  searchPrompt: {
    uz: "Mahsulot nomini yozing (masalan: sement 500, armatura 12):\n\nBir nechta mahsulot uchun vergul bilan ajrating.",
    ru: "Введите название товара (например: цемент 500, арматура 12):\n\nДля нескольких товаров разделите запятыми.",
  },
  noResults: {
    uz: "❌ Hech narsa topilmadi. Boshqa nom bilan qidiring.",
    ru: "❌ Ничего не найдено. Попробуйте другой запрос.",
  },
  mainMenu: {
    uz: "Asosiy menyu:",
    ru: "Главное меню:",
  },
  openSearch: {
    uz: "🔍 Qidiruv",
    ru: "🔍 Поиск",
  },
  openMiniApp: {
    uz: "📱 Keng qidiruv",
    ru: "📱 Расширенный поиск",
  },
  myOrders: {
    uz: "📦 Buyurtmalarim",
    ru: "📦 Мои заказы",
  },
  storePanelButton: {
    uz: "🏪 Do'kon paneli",
    ru: "🏪 Панель магазина",
  },
  storeOwnerLine: {
    uz: "🏪 Do'koningiz: {name}",
    ru: "🏪 Ваш магазин: {name}",
  },
  storePausedLine: {
    uz: "⏸ Vaqtincha to'xtatilgan",
    ru: "⏸ Временно приостановлен",
  },
  storeApplicationPending: {
    uz: "📋 Arizangiz ko'rib chiqilmoqda: {name}",
    ru: "📋 Заявка на рассмотрении: {name}",
  },
  storePanelLocalHint: {
    uz: "📋 Do'kon paneli (faqat kompyuterdan):\n{url}",
    ru: "📋 Панель магазина (только с компьютера):\n{url}",
  },
  partnerApply: {
    uz: "🏪 Do'kon sifatida qo'shilish",
    ru: "🏪 Подключить магазин",
  },
  settings: {
    uz: "⚙️ Sozlamalar",
    ru: "⚙️ Настройки",
  },
  inStock: {
    uz: "Mavjud",
    ru: "В наличии",
  },
  outOfStock: {
    uz: "Mavjud emas",
    ru: "Нет в наличии",
  },
  callStore: {
    uz: "📞 Qo'ng'iroq",
    ru: "📞 Позвонить",
  },
  viewMap: {
    uz: "🗺 Xaritada",
    ru: "🗺 На карте",
  },
  requestQuote: {
    uz: "💬 Savdo bilan bog'lanish",
    ru: "💬 Связаться с магазином",
  },
  addToCart: {
    uz: "🛒 Savatga",
    ru: "🛒 В корзину",
  },
  orderPlaced: {
    uz: "✅ Buyurtma yuborildi! Do'kon tez orada javob beradi.",
    ru: "✅ Заказ отправлен! Магазин скоро ответит.",
  },
  leadSent: {
    uz: "✅ So'rovingiz do'konga yuborildi!",
    ru: "✅ Запрос отправлен в магазин!",
  },
  partnerInstructions: {
    uz: "Do'kon ro'yxatdan o'tish uchun savollarga ketma-ket javob bering.",
    ru: "Для регистрации магазина ответьте на вопросы по очереди.",
  },
  partnerStepShopName: {
    uz: "🏪 <b>1/7</b> Do'kon nomi (Shop name) ni yozing:",
    ru: "🏪 <b>1/7</b> Введите название магазина (Shop name):",
  },
  partnerStepOrganization: {
    uz: "🏢 <b>2/7</b> Tashkilot nomi (Organization name) ni yozing:",
    ru: "🏢 <b>2/7</b> Введите название организации (Organization name):",
  },
  partnerStepAddress: {
    uz: "📍 <b>3/7</b> Do'kon manzilini yozing:",
    ru: "📍 <b>3/7</b> Введите адрес магазина:",
  },
  partnerStepLandmark: {
    uz: "🧭 <b>4/7</b> Mo'ljal / orientirni yozing:",
    ru: "🧭 <b>4/7</b> Введите ориентир (Mo'ljal):",
  },
  partnerStepContact: {
    uz: "🧑 <b>5/7</b> Mas'ul shaxs ismini yozing (Contact person):",
    ru: "🧑 <b>5/7</b> Введите имя контактного лица:",
  },
  partnerStepPhone: {
    uz: "📞 <b>6/7</b> Telefon raqamni yozing (+998...):",
    ru: "📞 <b>6/7</b> Введите телефон (+998...):",
  },
  partnerStepCity: {
    uz: "🏙 <b>7/7</b> Shaharni tanlang:",
    ru: "🏙 <b>7/7</b> Выберите город:",
  },
  partnerInvalidPhone: {
    uz: "❌ Noto'g'ri raqam. Masalan: +998901234567",
    ru: "❌ Неверный номер. Например: +998901234567",
  },
  partnerSubmitted: {
    uz: "✅ Arizangiz qabul qilindi! Admin tez orada ko'rib chiqadi.",
    ru: "✅ Заявка принята! Администратор скоро рассмотрит.",
  },
  newOrderStore: {
    uz: "🆕 Yangi buyurtma!",
    ru: "🆕 Новый заказ!",
  },
  newLeadStore: {
    uz: "💬 Yangi so'rov!",
    ru: "💬 Новый запрос!",
  },
  orderConfirmed: {
    uz: "✅ Buyurtmangiz tasdiqlandi.",
    ru: "✅ Ваш заказ подтверждён.",
  },
  orderReady: {
    uz: "📦 Buyurtmangiz tayyor!",
    ru: "📦 Ваш заказ готов!",
  },
  orderDelivered: {
    uz: "🎉 Buyurtma yetkazildi!",
    ru: "🎉 Заказ доставлен!",
  },
  orderCancelled: {
    uz: "❌ Buyurtma bekor qilindi.",
    ru: "❌ Заказ отменён.",
  },
  reportSubmitted: {
    uz: "✅ Taklifingiz qabul qilindi. Rahmat!",
    ru: "✅ Жалоба принята. Спасибо!",
  },
  bulkPrice: {
    uz: "Ulgurji",
    ru: "Опт",
  },
  updatedAt: {
    uz: "Yangilangan",
    ru: "Обновлено",
  },
  distance: {
    uz: "Masofa",
    ru: "Расстояние",
  },
  km: {
    uz: "km",
    ru: "км",
  },
  sum: {
    uz: "so'm",
    ru: "сум",
  },
};

export function t(key: keyof typeof messages, lang: Language, vars?: Record<string, string | number>): string {
  const msg = messages[key]?.[lang] ?? messages[key]?.uz ?? key;
  if (!vars) return msg;
  return Object.entries(vars).reduce(
    (acc, [k, v]) => acc.replace(new RegExp(`\\{${k}\\}`, "g"), String(v)),
    msg
  );
}

export function productName(result: { product_name_uz: string; product_name_ru: string }, lang: Language): string {
  return lang === "ru" ? result.product_name_ru : result.product_name_uz;
}

export function categoryName(result: { category_name_uz: string; category_name_ru: string }, lang: Language): string {
  return lang === "ru" ? result.category_name_ru : result.category_name_uz;
}
