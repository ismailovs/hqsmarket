"use client";

import { Home, Search, Heart, Package, User } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { mt, type MiniAppTab } from "@/lib/mini-app-i18n";
import type { Language } from "@arzonqurilish/shared";
import { useTelegram } from "./TelegramProvider";

const tabs: { id: MiniAppTab; icon: typeof Home; labelKey: "home" | "search" | "favorites" | "orders" | "profile" }[] = [
  { id: "home", icon: Home, labelKey: "home" },
  { id: "search", icon: Search, labelKey: "search" },
  { id: "favorites", icon: Heart, labelKey: "favorites" },
  { id: "orders", icon: Package, labelKey: "orders" },
  { id: "profile", icon: User, labelKey: "profile" },
];

export function BottomNav({
  active,
  onChange,
  lang,
  cartCount = 0,
}: {
  active: MiniAppTab;
  onChange: (tab: MiniAppTab) => void;
  lang: Language;
  cartCount?: number;
}) {
  const { haptic } = useTelegram();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-brand-purple/20 bg-[#12121c]/95 px-2 pb-[env(safe-area-inset-bottom)] pt-2 backdrop-blur-xl">
      <div className="mx-auto flex max-w-lg items-center justify-around">
        {tabs.map(({ id, icon: Icon, labelKey }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => { haptic("light"); onChange(id); }}
              className={cn(
                "relative flex flex-col items-center gap-0.5 rounded-xl px-3 py-2 transition-all duration-200",
                isActive ? "text-brand-purple-light" : "text-tg-hint hover:text-tg-text"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute inset-0 rounded-xl bg-brand-purple/15"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative">
                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                {id === "orders" && cartCount > 0 && (
                  <span className="absolute -right-2 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-amber text-[10px] font-bold text-black">
                    {cartCount > 9 ? "9+" : cartCount}
                  </span>
                )}
              </span>
              <span className="relative text-[10px] font-medium">{mt(labelKey, lang)}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
