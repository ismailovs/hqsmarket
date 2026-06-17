"use client";

import { useCallback, useEffect, useState } from "react";
import type { SearchResult, Category, CartItem, Language } from "@arzonqurilish/shared";
import { productName } from "@arzonqurilish/shared";
import { getCategories, getCities, createOrder, searchProducts } from "@/lib/api-client";
import { MainMenu } from "@/components/mini-app/MainMenu";
import { BottomNav } from "@/components/mini-app/BottomNav";
import { PopupManager, MenuButton } from "@/components/mini-app/Modal";
import { SearchView } from "@/components/mini-app/SearchView";
import { FavoritesView, OrdersView, ProfileView } from "@/components/mini-app/Views";
import { mt, type MiniAppTab, type PopupType } from "@/lib/mini-app-i18n";
import { useTelegram } from "@/components/mini-app/TelegramProvider";

const FAVORITES_KEY = "arzonqurilish_favorites";
const LANG_KEY = "arzonqurilish_lang";
const WELCOME_KEY = "arzonqurilish_welcome_seen";

function tabFromParam(param: string | null): MiniAppTab | null {
  if (param === "multi") return "multi";
  if (param === "search") return "search";
  if (param === "orders") return "orders";
  if (param === "profile") return "profile";
  if (param === "favorites") return "favorites";
  return null;
}

export default function MiniAppPage() {
  const { userId, haptic } = useTelegram();
  const [lang, setLang] = useState<Language>("uz");
  const [tab, setTab] = useState<MiniAppTab>("home");
  const [popup, setPopup] = useState<PopupType>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [cities, setCities] = useState<{ id: string; name_uz: string; name_ru: string }[]>([]);
  const [cityId, setCityId] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [favoriteResults, setFavoriteResults] = useState<SearchResult[]>([]);
  const [phone, setPhone] = useState("");

  useEffect(() => {
    const savedLang = localStorage.getItem(LANG_KEY) as Language | null;
    if (savedLang) setLang(savedLang);

    const savedFavs = localStorage.getItem(FAVORITES_KEY);
    if (savedFavs) setFavorites(JSON.parse(savedFavs));

    const urlTab = tabFromParam(new URLSearchParams(window.location.search).get("tab"));
    if (urlTab) setTab(urlTab);
    else if (!localStorage.getItem(WELCOME_KEY)) {
      setPopup("welcome");
      localStorage.setItem(WELCOME_KEY, "1");
    }

    getCategories().then(setCategories);
    getCities().then((data) => {
      setCities(data);
      if (data[0]) setCityId(data[0].id);
    });
  }, []);

  useEffect(() => {
    localStorage.setItem(LANG_KEY, lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    if (!favorites.length) {
      setFavoriteResults([]);
      return;
    }
    searchProducts({ q: "sement", limit: 50 }).then((all) => {
      setFavoriteResults(all.filter((r) => favorites.includes(r.store_product_id)));
    }).catch(() => {});
  }, [favorites]);

  const handleSetLang = (l: Language) => {
    setLang(l);
    haptic("light");
  };

  const addToCart = useCallback((result: SearchResult) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.store_product_id === result.store_product_id);
      if (existing) {
        return prev.map((i) =>
          i.store_product_id === result.store_product_id
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      }
      return [
        ...prev,
        {
          store_product_id: result.store_product_id,
          product_name: productName(result, lang),
          store_id: result.store_id,
          store_name: result.store_name,
          unit: result.unit,
          price: Number(result.price),
          quantity: 1,
        },
      ];
    });
    haptic("medium");
  }, [lang, haptic]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
    haptic("light");
  };

  const storeIds = new Set(cart.map((i) => i.store_id));

  const handleCheckout = async () => {
    if (!cart.length || storeIds.size > 1 || !phone) return;
    await createOrder({
      telegram_user_id: userId || 1,
      store_id: cart[0]!.store_id,
      delivery_type: "pickup",
      phone,
      items: cart.map((i) => ({ store_product_id: i.store_product_id, quantity: i.quantity })),
    });
    setCart([]);
    setPopup(null);
    setPhone("");
    haptic("heavy");
    alert(mt("orderSent", lang));
  };

  const checkoutContent = (
    <div>
      {storeIds.size > 1 && (
        <p className="mb-3 text-sm text-red-400">{mt("oneStoreOnly", lang)}</p>
      )}
      <label className="mb-1 block text-xs text-tg-hint">{mt("phone", lang)}</label>
      <input
        className="mb-4 w-full rounded-tg border border-brand-purple/30 bg-[#0f0f17] px-3 py-2.5 text-sm text-tg-text outline-none focus:border-brand-purple"
        placeholder="+998901234567"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />
      <div className="flex gap-2">
        <MenuButton icon="✕" label={mt("cancel", lang)} onClick={() => setPopup(null)} variant="half" />
        <MenuButton
          icon="✅"
          label={mt("submit", lang)}
          onClick={handleCheckout}
          variant="half"
          className={!phone || storeIds.size > 1 ? "opacity-50 pointer-events-none" : ""}
        />
      </div>
    </div>
  );

  return (
    <>
      {tab === "home" && (
        <MainMenu
          lang={lang}
          onNavigate={(t) => setTab(t)}
          onOpenPopup={setPopup}
        />
      )}

      {tab === "search" && (
        <SearchView
          lang={lang}
          mode="single"
          categories={categories}
          cities={cities}
          cityId={cityId}
          onCityChange={setCityId}
          cart={cart}
          onAddToCart={addToCart}
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
        />
      )}

      {tab === "multi" && (
        <SearchView
          lang={lang}
          mode="multi"
          categories={categories}
          cities={cities}
          cityId={cityId}
          onCityChange={setCityId}
          cart={cart}
          onAddToCart={addToCart}
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
        />
      )}

      {tab === "favorites" && (
        <FavoritesView
          lang={lang}
          favorites={favorites}
          favoriteResults={favoriteResults}
          onToggleFavorite={toggleFavorite}
          onAddToCart={addToCart}
        />
      )}

      {tab === "orders" && (
        <OrdersView
          lang={lang}
          cart={cart}
          onCheckout={() => setPopup("checkout")}
        />
      )}

      {tab === "profile" && (
        <ProfileView lang={lang} onOpenPopup={setPopup} />
      )}

      <BottomNav
        active={tab}
        onChange={setTab}
        lang={lang}
        cartCount={cart.reduce((s, i) => s + i.quantity, 0)}
      />

      <PopupManager
        popup={popup}
        onClose={() => setPopup(null)}
        lang={lang}
        onSetLang={handleSetLang}
        onNavigate={(t) => { setPopup(null); setTab(t); }}
        checkoutContent={checkoutContent}
      />
    </>
  );
}
