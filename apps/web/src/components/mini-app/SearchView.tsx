"use client";

import { useCallback, useState } from "react";
import { Search, Loader2 } from "lucide-react";
import type { SearchResult, Category, Language, CartItem } from "@arzonqurilish/shared";
import { searchProducts } from "@/lib/api-client";
import { mt } from "@/lib/mini-app-i18n";
import { ProductCard } from "./ProductCard";
import { useTelegram } from "./TelegramProvider";

interface SearchViewProps {
  lang: Language;
  mode: "single" | "multi";
  categories: Category[];
  cities: { id: string; name_uz: string; name_ru: string }[];
  cityId: string;
  onCityChange: (id: string) => void;
  cart: CartItem[];
  onAddToCart: (result: SearchResult) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
}

export function SearchView({
  lang,
  mode,
  categories,
  cities,
  cityId,
  onCityChange,
  onAddToCart,
  favorites,
  onToggleFavorite,
}: SearchViewProps) {
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [deliveryOnly, setDeliveryOnly] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const { haptic } = useTelegram();

  const doSearch = useCallback(async () => {
    if (!query.trim()) return;
    setLoading(true);
    haptic("medium");
    try {
      if (mode === "multi") {
        const terms = query.split(/[,;\n]+/).map((t) => t.trim()).filter(Boolean);
        const allResults: SearchResult[] = [];
        for (const term of terms) {
          const data = await searchProducts({
            q: term,
            cityId: cityId || undefined,
            inStockOnly,
            deliveryOnly,
            limit: 5,
          });
          allResults.push(...data);
        }
        const seen = new Set<string>();
        setResults(allResults.filter((r) => {
          if (seen.has(r.store_product_id)) return false;
          seen.add(r.store_product_id);
          return true;
        }));
      } else {
        const data = await searchProducts({
          q: query,
          cityId: cityId || undefined,
          categoryId: categoryId || undefined,
          inStockOnly,
          deliveryOnly,
          limit: 20,
        });
        setResults(data);
      }
    } finally {
      setLoading(false);
    }
  }, [query, cityId, categoryId, inStockOnly, deliveryOnly, mode, haptic]);

  return (
    <div className="px-4 pb-24 pt-4">
      <h2 className="mb-4 text-lg font-bold text-brand-purple-light">
        {mode === "multi" ? mt("multiSearch", lang) : mt("searchMaterials", lang)}
      </h2>

      <div className="mb-4 space-y-3">
        {mode === "multi" ? (
          <textarea
            className="w-full rounded-tg border border-brand-purple/30 bg-[#1a1a28]/80 p-3 text-sm text-tg-text outline-none backdrop-blur-md focus:border-brand-purple"
            rows={3}
            placeholder={mt("multiPlaceholder", lang)}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        ) : (
          <input
            className="w-full rounded-tg border border-brand-purple/30 bg-[#1a1a28]/80 px-4 py-3 text-sm text-tg-text outline-none backdrop-blur-md focus:border-brand-purple"
            placeholder={mt("searchPlaceholder", lang)}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && doSearch()}
          />
        )}

        <div className="grid grid-cols-2 gap-2">
          <select
            className="rounded-tg border border-brand-purple/30 bg-[#1a1a28]/80 px-3 py-2.5 text-sm text-tg-text outline-none"
            value={cityId}
            onChange={(e) => onCityChange(e.target.value)}
          >
            {cities.map((c) => (
              <option key={c.id} value={c.id}>{lang === "ru" ? c.name_ru : c.name_uz}</option>
            ))}
          </select>
          {mode === "single" && (
            <select
              className="rounded-tg border border-brand-purple/30 bg-[#1a1a28]/80 px-3 py-2.5 text-sm text-tg-text outline-none"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">{mt("allCategories", lang)}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{lang === "ru" ? c.name_ru : c.name_uz}</option>
              ))}
            </select>
          )}
        </div>

        <div className="flex gap-4 text-xs text-tg-hint">
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} className="accent-brand-purple" />
            {mt("inStock", lang)}
          </label>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" checked={deliveryOnly} onChange={(e) => setDeliveryOnly(e.target.checked)} className="accent-brand-purple" />
            {mt("delivery", lang)}
          </label>
        </div>

        <button
          onClick={doSearch}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-tg border-2 border-brand-purple bg-brand-purple/20 py-3.5 text-base font-semibold text-brand-purple-light transition hover:bg-brand-purple/30 disabled:opacity-50"
        >
          {loading ? <Loader2 size={20} className="animate-spin" /> : <Search size={20} />}
          {mt("search", lang)}
        </button>
      </div>

      {results.length === 0 && !loading && query && (
        <p className="py-8 text-center text-sm text-tg-hint">{mt("noResults", lang)}</p>
      )}

      <div className="space-y-3">
        {results.map((r, i) => (
          <ProductCard
            key={r.store_product_id}
            result={r}
            lang={lang}
            index={i}
            isFavorite={favorites.includes(r.store_product_id)}
            onToggleFavorite={() => onToggleFavorite(r.store_product_id)}
            onAddToCart={() => { haptic("light"); onAddToCart(r); }}
          />
        ))}
      </div>
    </div>
  );
}
