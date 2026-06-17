import type { Language } from "@arzonqurilish/shared";

export type MiniAppTab = "home" | "search" | "multi" | "favorites" | "orders" | "profile";
export type PopupType = "welcome" | "language" | "howto" | "feedback" | "info" | "checkout" | null;

export const miniAppText = {
  appName: { uz: "Arzon Qurilish", ru: "Arzon Qurilish" },
  tagline: { uz: "Xorazm — eng arzon qurilish materiallari", ru: "Хорезм — самые выгодные стройматериалы" },
  searchMaterials: { uz: "Materiallarni qidirish", ru: "Поиск материалов" },
  multiSearch: { uz: "Bir nechta mahsulot qidirish", ru: "Поиск нескольких товаров" },
  account: { uz: "Шахсий кабинет", ru: "Аккаунт" },
  info: { uz: "Ma'lumot va qo'llanma", ru: "Информация" },
  feedback: { uz: "Fikr qoldirish", ru: "Оставить отзыв" },
  howToUseSection: { uz: "Qanday foydalanish", ru: "Как пользоваться" },
  language: { uz: "Til", ru: "Язык" },
  welcomeTitle: { uz: "Xush kelibsiz!", ru: "Добро пожаловать!" },
  welcomeBody: {
    uz: "Qurilish materiallarini qidiring, narxlarni taqqoslang va do'konlardan buyurtma bering.",
    ru: "Ищите стройматериалы, сравнивайте цены и заказывайте в магазинах.",
  },
  startSearch: { uz: "Qidirishni boshlash", ru: "Начать поиск" },
  close: { uz: "Yopish", ru: "Закрыть" },
  home: { uz: "Bosh sahifa", ru: "Главная" },
  search: { uz: "Qidiruv", ru: "Поиск" },
  favorites: { uz: "Sevimlilar", ru: "Избранное" },
  orders: { uz: "Buyurtmalar", ru: "Заказы" },
  profile: { uz: "Profil", ru: "Профиль" },
  searchPlaceholder: { uz: "Sement, armatura, plitka...", ru: "Цемент, арматура, плитка..." },
  multiPlaceholder: {
    uz: "Vergul bilan ajrating:\nsement 500, armatura 12, plitka",
    ru: "Разделите запятыми:\nцемент 500, арматура 12, плитка",
  },
  inStock: { uz: "Mavjud", ru: "В наличии" },
  outOfStock: { uz: "Mavjud emas", ru: "Нет в наличии" },
  addToCart: { uz: "Savatga", ru: "В корзину" },
  call: { uz: "Qo'ng'iroq", ru: "Позвонить" },
  map: { uz: "Xarita", ru: "Карта" },
  order: { uz: "Buyurtma", ru: "Заказ" },
  noResults: { uz: "Hech narsa topilmadi", ru: "Ничего не найдено" },
  noFavorites: { uz: "Sevimlilar ro'yxati bo'sh", ru: "Список избранного пуст" },
  noOrders: { uz: "Buyurtmalar yo'q", ru: "Заказов нет" },
  howToSteps: {
    uz: [
      "Mahsulot nomini yozing yoki Mini App qidiruvidan foydalaning",
      "Narxlarni taqqoslang va eng arzon do'konni tanlang",
      "Savatga qo'shing yoki do'kon bilan bog'laning",
      "Buyurtma bering — do'kon tez orada javob beradi",
    ],
    ru: [
      "Введите название товара или используйте поиск в Mini App",
      "Сравните цены и выберите самый выгодный магазин",
      "Добавьте в корзину или свяжитесь с магазином",
      "Оформите заказ — магазин скоро ответит",
    ],
  },
  feedbackPlaceholder: {
    uz: "Taklif yoki shikoyatingizni yozing...",
    ru: "Напишите предложение или жалобу...",
  },
  feedbackSent: { uz: "Rahmat! Fikringiz qabul qilindi.", ru: "Спасибо! Отзыв принят." },
  infoText: {
    uz: "Arzon Qurilish — Xorazm viloyatidagi qurilish materiallari bo'yicha narx taqqoslash platformasi. Ma'lumotlar do'konlar tomonidan taqdim etiladi.",
    ru: "Arzon Qurilish — платформа сравнения цен на стройматериалы в Хорезмской области. Данные предоставляются магазинами.",
  },
  allCategories: { uz: "Barcha kategoriyalar", ru: "Все категории" },
  delivery: { uz: "Yetkazish", ru: "Доставка" },
  checkout: { uz: "Buyurtma berish", ru: "Оформление заказа" },
  phone: { uz: "Telefon raqam", ru: "Номер телефона" },
  submit: { uz: "Yuborish", ru: "Отправить" },
  cancel: { uz: "Bekor qilish", ru: "Отмена" },
  orderSent: { uz: "Buyurtma yuborildi!", ru: "Заказ отправлен!" },
  oneStoreOnly: { uz: "Faqat bitta do'kondan buyurtma!", ru: "Заказ только из одного магазина!" },
  items: { uz: "ta", ru: "шт." },
  region: { uz: "Xorazm viloyati", ru: "Хорезмская область" },
} as const;

export function mt(key: Exclude<keyof typeof miniAppText, "howToSteps">, lang: Language): string {
  const val = miniAppText[key];
  if (typeof val === "object" && val !== null && "uz" in val && !Array.isArray(val)) {
    return (val as { uz: string; ru: string })[lang];
  }
  return String(val);
}

export function mtSteps(lang: Language): readonly string[] {
  return miniAppText.howToSteps[lang];
}
