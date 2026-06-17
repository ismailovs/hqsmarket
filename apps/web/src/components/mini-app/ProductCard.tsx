"use client";

import { motion } from "framer-motion";
import { Phone, MapPin, ShoppingCart, Star } from "lucide-react";
import type { SearchResult, Language } from "@arzonqurilish/shared";
import { formatPrice, yandexMapsLink, productName } from "@arzonqurilish/shared";
import { cn } from "@/lib/cn";
import { mt } from "@/lib/mini-app-i18n";

export function ProductCard({
  result,
  lang,
  onAddToCart,
  onToggleFavorite,
  isFavorite,
  index = 0,
}: {
  result: SearchResult;
  lang: Language;
  onAddToCart: () => void;
  onToggleFavorite?: () => void;
  isFavorite?: boolean;
  index?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.25 }}
      className="rounded-tg-lg border border-brand-purple/25 bg-[#1a1a28]/70 p-4 shadow-glass backdrop-blur-md"
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-tg-text">{productName(result, lang)}</h3>
          <p className="text-xs text-tg-hint">{result.unit} · {result.store_name}</p>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full px-2 py-0.5 text-xs font-medium",
            result.in_stock ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"
          )}
        >
          {result.in_stock ? mt("inStock", lang) : mt("outOfStock", lang)}
        </span>
      </div>

      <div className="mb-1 text-xl font-bold text-brand-amber">{formatPrice(Number(result.price), lang)}</div>
      {result.price_bulk && (
        <p className="mb-2 text-xs text-tg-hint">
          Ulgurji: {formatPrice(Number(result.price_bulk), lang)}
        </p>
      )}

      <p className="mb-3 line-clamp-2 text-xs text-tg-hint">{result.store_address}</p>

      <div className="flex items-center gap-1 text-xs text-tg-hint">
        <Star size={12} className="fill-brand-amber text-brand-amber" />
        {Number(result.store_rating_avg).toFixed(1)}
      </div>

      <div className="mt-3 flex gap-2">
        <a
          href={`tel:${result.store_phone}`}
          className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-brand-purple/30 bg-[#0f0f17] py-2 text-xs font-medium text-brand-purple-light transition hover:border-brand-purple"
        >
          <Phone size={14} /> {mt("call", lang)}
        </a>
        <a
          href={yandexMapsLink(result.lat, result.lng, result.store_name)}
          target="_blank"
          rel="noreferrer"
          className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-brand-purple/30 bg-[#0f0f17] py-2 text-xs font-medium text-brand-purple-light transition hover:border-brand-purple"
        >
          <MapPin size={14} /> {mt("map", lang)}
        </a>
        {onToggleFavorite && (
          <button
            onClick={onToggleFavorite}
            className={cn(
              "rounded-lg border px-3 py-2 text-xs transition",
              isFavorite
                ? "border-red-400/50 bg-red-500/10 text-red-400"
                : "border-brand-purple/30 bg-[#0f0f17] text-tg-hint hover:text-red-400"
            )}
          >
            ♥
          </button>
        )}
        <button
          onClick={onAddToCart}
          className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-brand-purple py-2 text-xs font-semibold text-white shadow-btn transition hover:bg-brand-purple/90"
        >
          <ShoppingCart size={14} /> {mt("addToCart", lang)}
        </button>
      </div>
    </motion.div>
  );
}
