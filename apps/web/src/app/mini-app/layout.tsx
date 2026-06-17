import Script from "next/script";
import type { Metadata } from "next";
import { TelegramProvider } from "@/components/mini-app/TelegramProvider";
import "./mini-app.css";

export const metadata: Metadata = {
  title: "Arzon Qurilish",
  description: "Qurilish materiallari qidiruvi — Xorazm",
  icons: { icon: "/logo.svg", apple: "/logo.svg" },
};

export default function MiniAppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Script src="https://telegram.org/js/telegram-web-app.js" strategy="beforeInteractive" />
      <TelegramProvider>
        <div className="mini-app-shell min-h-screen bg-[#0f0f17] text-tg-text">{children}</div>
      </TelegramProvider>
    </>
  );
}
