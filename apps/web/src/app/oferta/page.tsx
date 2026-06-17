"use client";

import { useState } from "react";
import Link from "next/link";
import {
  partnerOfertaFullText,
  partnerOfertaTitle,
  PARTNER_OFERTA_VERSION,
} from "@arzonqurilish/shared";

export default function OfertaPage() {
  const [lang, setLang] = useState<"uz" | "ru">("uz");

  return (
    <div>
      <div className="header">
        <h1>📜 {partnerOfertaTitle(lang)}</h1>
        <p>Versiya: {PARTNER_OFERTA_VERSION}</p>
        <Link href="/" className="muted">← Bosh sahifa</Link>
      </div>
      <div className="container">
        <div className="tabs" style={{ marginBottom: 16 }}>
          <button className={`tab ${lang === "uz" ? "active" : ""}`} onClick={() => setLang("uz")}>O&apos;zbekcha</button>
          <button className={`tab ${lang === "ru" ? "active" : ""}`} onClick={() => setLang("ru")}>Русский</button>
        </div>
        <div className="card" style={{ whiteSpace: "pre-wrap", lineHeight: 1.6, fontSize: 14 }}>
          {partnerOfertaFullText(lang)}
        </div>
        <p className="muted" style={{ marginTop: 16 }}>
          {lang === "ru"
            ? "Для регистрации магазина используйте команду /partner в Telegram-боте."
            : "Do'kon ro'yxatdan o'tish uchun Telegram botda /partner buyrug'idan foydalaning."}
        </p>
      </div>
    </div>
  );
}
