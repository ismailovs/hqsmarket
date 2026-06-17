"use client";

import { MenuButton } from "./Modal";
import { HeroBanner } from "./HeroBanner";
import { mt } from "@/lib/mini-app-i18n";
import type { Language } from "@arzonqurilish/shared";
import type { PopupType } from "@/lib/mini-app-i18n";
import type { MiniAppTab } from "@/lib/mini-app-i18n";
import { useTelegram } from "./TelegramProvider";

interface MainMenuProps {
  lang: Language;
  onNavigate: (tab: MiniAppTab) => void;
  onOpenPopup: (popup: PopupType) => void;
}

export function MainMenu({ lang, onNavigate, onOpenPopup }: MainMenuProps) {
  const { userName, haptic } = useTelegram();

  const tap = (fn: () => void) => {
    haptic("light");
    fn();
  };

  return (
    <div className="menu px-4 pb-24 pt-2">
      <HeroBanner lang={lang} userName={userName} />

      <div className="flex flex-col gap-2">
        <MenuButton
          icon="🔍"
          label={mt("searchMaterials", lang)}
          onClick={() => tap(() => onNavigate("search"))}
        />
        <MenuButton
          icon="📋"
          label={mt("multiSearch", lang)}
          onClick={() => tap(() => onNavigate("multi"))}
        />
        <MenuButton
          icon="🧑"
          label={mt("account", lang)}
          onClick={() => tap(() => onNavigate("profile"))}
        />
        <MenuButton
          icon="📖"
          label={mt("info", lang)}
          onClick={() => tap(() => onOpenPopup("info"))}
        />

        <MenuButton
          icon="📝"
          label={mt("feedback", lang)}
          onClick={() => tap(() => onOpenPopup("feedback"))}
        />

        <MenuButton
          icon="🌐"
          label={mt("language", lang)}
          onClick={() => tap(() => onOpenPopup("language"))}
        />
      </div>
    </div>
  );
}
