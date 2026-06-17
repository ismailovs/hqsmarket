"use client";

import { cn } from "@/lib/cn";

interface LogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
  lang?: "uz" | "ru";
  className?: string;
}

const sizes = {
  sm: { img: 32, text: "text-sm" },
  md: { img: 40, text: "text-base" },
  lg: { img: 56, text: "text-lg" },
  xl: { img: 72, text: "text-xl" },
};

export function Logo({ size = "md", showText = false, lang = "uz", className }: LogoProps) {
  const s = sizes[size];

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <img
        src="/logo.svg"
        alt="Arzon Qurilish"
        width={s.img}
        height={s.img}
        className="shrink-0 rounded-2xl shadow-btn"
      />
      {showText && (
        <div className={cn(size === "xl" && "text-center")}>
          <div className={cn("font-bold leading-tight text-white", s.text)}>Arzon Qurilish</div>
          <div className="text-xs text-brand-purple-light/80">
            {lang === "ru" ? "Хорезм · стройматериалы" : "Xorazm · qurilish"}
          </div>
        </div>
      )}
    </div>
  );
}
