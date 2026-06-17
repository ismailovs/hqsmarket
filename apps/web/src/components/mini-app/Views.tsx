"use client";

import { Heart, Package, Globe } from "lucide-react";
import type { Language, CartItem, SearchResult } from "@arzonqurilish/shared";
import { formatPrice } from "@arzonqurilish/shared";
import { mt, type PopupType } from "@/lib/mini-app-i18n";
import { ProductCard } from "./ProductCard";
import { MenuButton } from "./Modal";
import { Logo } from "./Logo";
import { useTelegram } from "./TelegramProvider";

export function FavoritesView({
  lang,
  favorites,
  favoriteResults,
  onToggleFavorite,
  onAddToCart,
}: {
  lang: Language;
  favorites: string[];
  favoriteResults: SearchResult[];
  onToggleFavorite: (id: string) => void;
  onAddToCart: (r: SearchResult) => void;
}) {
  if (!favorites.length) {
    return (
      <div className="flex flex-col items-center justify-center px-4 py-20 text-center">
        <Heart size={48} className="mb-4 text-brand-purple/40" />
        <p className="text-tg-hint">{mt("noFavorites", lang)}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 px-4 pb-24 pt-4">
      <h2 className="text-lg font-bold text-brand-purple-light">{mt("favorites", lang)}</h2>
      {favoriteResults.map((r, i) => (
        <ProductCard
          key={r.store_product_id}
          result={r}
          lang={lang}
          index={i}
          isFavorite
          onToggleFavorite={() => onToggleFavorite(r.store_product_id)}
          onAddToCart={() => onAddToCart(r)}
        />
      ))}
    </div>
  );
}

export function OrdersView({
  lang,
  cart,
  onCheckout,
}: {
  lang: Language;
  cart: CartItem[];
  onCheckout: () => void;
}) {
  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);

  if (!cart.length) {
    return (
      <div className="flex flex-col items-center justify-center px-4 py-20 text-center">
        <Package size={48} className="mb-4 text-brand-purple/40" />
        <p className="text-tg-hint">{mt("noOrders", lang)}</p>
      </div>
    );
  }

  return (
    <div className="px-4 pb-24 pt-4">
      <h2 className="mb-4 text-lg font-bold text-brand-purple-light">{mt("orders", lang)} — Savat</h2>
      <div className="space-y-2">
        {cart.map((item) => (
          <div key={item.store_product_id} className="rounded-tg border border-brand-purple/25 bg-[#1a1a28]/70 p-3 backdrop-blur-md">
            <div className="font-medium text-tg-text">{item.product_name}</div>
            <div className="text-xs text-tg-hint">{item.store_name} · x{item.quantity}</div>
            <div className="mt-1 font-semibold text-brand-amber">{formatPrice(item.price * item.quantity, lang)}</div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between rounded-tg-lg border border-brand-purple/30 bg-brand-purple/10 p-4">
        <span className="text-lg font-bold text-brand-amber">{formatPrice(total, lang)}</span>
        <MenuButton icon="📦" label={mt("order", lang)} onClick={onCheckout} className="!w-auto !py-3 !px-6" />
      </div>
    </div>
  );
}

export function ProfileView({
  lang,
  onOpenPopup,
}: {
  lang: Language;
  onOpenPopup: (p: PopupType) => void;
}) {
  const { userName, userId } = useTelegram();

  return (
    <div className="px-4 pb-24 pt-4">
      <div className="mb-6 rounded-tg-lg border border-brand-purple/30 bg-[#1a1a28]/70 p-5 backdrop-blur-md">
        <Logo size="lg" lang={lang} showText className="mb-4" />
        <div className="border-t border-brand-purple/20 pt-4">
          <h2 className="text-lg font-bold text-tg-text">{userName || mt("account", lang)}</h2>
          {userId > 0 && <p className="text-xs text-tg-hint">Telegram ID: {userId}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <MenuButton icon={<Globe size={18} />} label={mt("language", lang)} onClick={() => onOpenPopup("language")} />
        <MenuButton icon="📖" label={mt("info", lang)} onClick={() => onOpenPopup("info")} />
        <MenuButton icon="📝" label={mt("feedback", lang)} onClick={() => onOpenPopup("feedback")} />
      </div>
    </div>
  );
}
