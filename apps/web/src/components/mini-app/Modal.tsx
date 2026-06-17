"use client";

import { useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { mt, mtSteps, type PopupType } from "@/lib/mini-app-i18n";
import type { Language } from "@arzonqurilish/shared";
import { Logo } from "./Logo";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  lang: Language;
  size?: "sm" | "md" | "lg";
}

export function Modal({ open, onClose, title, children, lang, size = "md" }: ModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <motion.div
            className="absolute inset-0 bg-black/65 backdrop-blur-sm"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            className={cn(
              "relative w-full rounded-tg-lg border-2 border-brand-purple/50 bg-[#1a1a28]/95 p-6 shadow-glass backdrop-blur-xl",
              size === "sm" && "max-w-sm",
              size === "md" && "max-w-md",
              size === "lg" && "max-w-lg"
            )}
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              {title && <h2 className="text-xl font-bold text-brand-purple-light">{title}</h2>}
              <button
                onClick={onClose}
                className="ml-auto rounded-full p-1.5 text-tg-hint transition-colors hover:bg-white/10 hover:text-tg-text"
                aria-label={mt("close", lang)}
              >
                <X size={20} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface MenuButtonProps {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  variant?: "full" | "half";
  className?: string;
}

export function MenuButton({ icon, label, onClick, variant = "full", className }: MenuButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      whileHover={{ scale: 1.01 }}
      transition={{ duration: 0.15 }}
      onClick={onClick}
      className={cn(
        "flex items-center justify-center gap-2.5 rounded-tg border-2 border-brand-purple/60 bg-[#1e1e2e]/80 px-4 py-[18px] text-base font-semibold text-brand-purple-light shadow-btn backdrop-blur-md transition-all duration-200 hover:border-brand-purple hover:bg-[#252538]/90 active:shadow-none",
        variant === "full" && "w-full",
        variant === "half" && "flex-1",
        className
      )}
    >
      <span className="text-xl">{icon}</span>
      <span>{label}</span>
    </motion.button>
  );
}

export function PopupManager({
  popup,
  onClose,
  lang,
  onSetLang,
  onNavigate,
  checkoutContent,
}: {
  popup: PopupType;
  onClose: () => void;
  lang: Language;
  onSetLang: (l: Language) => void;
  onNavigate: (tab: "search" | "multi" | "profile") => void;
  checkoutContent?: ReactNode;
}) {
  return (
    <>
      <Modal open={popup === "welcome"} onClose={onClose} lang={lang} size="sm">
        <div className="flex flex-col items-center text-center">
          <Logo size="xl" showText lang={lang} className="mb-4 flex-col !items-center !gap-3" />
          <h2 className="mb-2 text-xl font-bold text-brand-purple-light">{mt("welcomeTitle", lang)}</h2>
          <p className="mb-6 text-sm leading-relaxed text-tg-hint">{mt("welcomeBody", lang)}</p>
          <MenuButton
            icon="🔍"
            label={mt("startSearch", lang)}
            onClick={() => { onClose(); onNavigate("search"); }}
          />
        </div>
      </Modal>

      <Modal open={popup === "language"} onClose={onClose} title={mt("language", lang)} lang={lang}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <MenuButton icon="🇺🇿" label="O'zbekcha" onClick={() => { onSetLang("uz"); onClose(); }} />
          <MenuButton icon="🇷🇺" label="Русский" onClick={() => { onSetLang("ru"); onClose(); }} />
        </div>
      </Modal>

      <Modal open={popup === "info" || popup === "howto"} onClose={onClose} title={mt("info", lang)} lang={lang} size="lg">
        <p className="mb-4 text-sm leading-relaxed text-tg-hint">{mt("infoText", lang)}</p>
        <h3 className="mb-3 text-sm font-semibold text-tg-text">{mt("howToUseSection", lang)}</h3>
        <ol className="space-y-3 text-sm text-tg-hint">
          {mtSteps(lang).map((step, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-purple/30 text-xs font-bold text-brand-purple-light">
                {i + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </Modal>

      <Modal open={popup === "feedback"} onClose={onClose} title={mt("feedback", lang)} lang={lang}>
        <FeedbackForm lang={lang} />
      </Modal>

      <Modal open={popup === "checkout"} onClose={onClose} title={mt("checkout", lang)} lang={lang}>
        {checkoutContent}
      </Modal>
    </>
  );
}

function FeedbackForm({ lang }: { lang: Language }) {
  const [sent, setSent] = useState(false);
  const [text, setText] = useState("");

  return sent ? (
    <p className="text-center text-brand-purple-light">{mt("feedbackSent", lang)}</p>
  ) : (
    <>
      <textarea
        className="mb-4 w-full rounded-tg border border-brand-purple/30 bg-[#0f0f17] p-3 text-sm text-tg-text outline-none focus:border-brand-purple"
        rows={4}
        placeholder={mt("feedbackPlaceholder", lang)}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <MenuButton icon="✉️" label={mt("submit", lang)} onClick={() => setSent(true)} />
    </>
  );
}
