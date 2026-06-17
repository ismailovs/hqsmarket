"use client";

import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { mt } from "@/lib/mini-app-i18n";
import { Logo } from "./Logo";
import type { Language } from "@arzonqurilish/shared";

export function HeroBanner({ lang, userName }: { lang: Language; userName?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="relative mb-6 overflow-hidden rounded-tg-lg border border-brand-purple/30 shadow-glass"
    >
      {/* Construction skyline background */}
      <img
        src="/hero-bg.svg"
        alt=""
        aria-hidden
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f17] via-[#0f0f17]/70 to-transparent" aria-hidden />
      <div className="absolute inset-0 bg-brand-purple/10 backdrop-blur-[1px]" aria-hidden />

      <div className="relative px-5 py-6">
        <div className="mb-4 flex items-center gap-3">
          <Logo size="lg" lang={lang} />
        </div>
        <div className="mb-2 flex items-center gap-1 text-xs text-brand-purple-light/90">
          <MapPin size={12} />
          {mt("region", lang)}
        </div>
        <p className="text-sm leading-relaxed text-white/80">
          {userName ? (
            <>
              <span className="font-semibold text-brand-purple-light">{userName}</span>
              {lang === "ru" ? ", " : ", "}
            </>
          ) : null}
          {mt("tagline", lang)}
        </p>
      </div>
    </motion.div>
  );
}
