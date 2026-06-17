"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export interface TelegramWebApp {
  ready: () => void;
  expand: () => void;
  close: () => void;
  setHeaderColor: (color: string) => void;
  setBackgroundColor: (color: string) => void;
  HapticFeedback?: {
    impactOccurred: (style: "light" | "medium" | "heavy") => void;
  };
  initDataUnsafe?: {
    user?: { id: number; first_name?: string; last_name?: string; username?: string };
  };
  themeParams: {
    bg_color?: string;
    text_color?: string;
    hint_color?: string;
    button_color?: string;
    button_text_color?: string;
    secondary_bg_color?: string;
  };
  colorScheme?: "light" | "dark";
  MainButton: {
    text: string;
    color: string;
    textColor: string;
    isVisible: boolean;
    show: () => void;
    hide: () => void;
    onClick: (cb: () => void) => void;
    offClick: (cb: () => void) => void;
  };
}

declare global {
  interface Window {
    Telegram?: { WebApp: TelegramWebApp };
  }
}

interface TelegramContextValue {
  webApp: TelegramWebApp | null;
  userId: number;
  userName: string;
  isReady: boolean;
  haptic: (style?: "light" | "medium" | "heavy") => void;
}

const TelegramContext = createContext<TelegramContextValue>({
  webApp: null,
  userId: 0,
  userName: "",
  isReady: false,
  haptic: () => {},
});

export function TelegramProvider({ children }: { children: ReactNode }) {
  const [webApp, setWebApp] = useState<TelegramWebApp | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [userId, setUserId] = useState(0);
  const [userName, setUserName] = useState("");

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg) {
      setIsReady(true);
      return;
    }

    tg.ready();
    tg.expand();
    tg.setHeaderColor("#14141f");
    tg.setBackgroundColor("#0f0f17");

    const tp = tg.themeParams;
    const root = document.documentElement;
    root.style.setProperty("--tg-bg", tp.bg_color ?? "#0f0f17");
    root.style.setProperty("--tg-text", tp.text_color ?? "#f0f0f5");
    root.style.setProperty("--tg-hint", tp.hint_color ?? "#8b8b9e");
    root.style.setProperty("--tg-accent", tp.button_color ?? "#6b5cff");
    root.style.setProperty("--tg-accent-text", tp.button_text_color ?? "#ffffff");
    root.style.setProperty("--tg-secondary", tp.secondary_bg_color ?? "#1a1a28");
    root.style.setProperty("--tg-border", "rgba(107, 92, 255, 0.35)");

    const user = tg.initDataUnsafe?.user;
    if (user?.id) setUserId(user.id);
    if (user?.first_name) setUserName(user.first_name);

    setWebApp(tg);
    setIsReady(true);
  }, []);

  const haptic = (style: "light" | "medium" | "heavy" = "light") => {
    webApp?.HapticFeedback?.impactOccurred(style);
  };

  return (
    <TelegramContext.Provider value={{ webApp, userId, userName, isReady, haptic }}>
      {children}
    </TelegramContext.Provider>
  );
}

export function useTelegram() {
  return useContext(TelegramContext);
}
