"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { translations } from "@/lib/translate";

export type Locale = "hi" | "en";

type LanguageContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (hi: string, en: string) => string;
  tr: (key: string) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

const STORAGE_KEY = "mahasabha-locale";

// 🔑 Read locale SYNCHRONOUSLY before first render (client-only).
// This prevents the "flashes to Hindi, then switches to English" flicker.
function readInitialLocale(): Locale {
  if (typeof window === "undefined") return "hi";
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === "en" || saved === "hi" ? saved : "hi";
  } catch {
    return "hi";
  }
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  // ⚡ Initial state is read from localStorage synchronously — NO useEffect flash
  const [locale, setLocaleState] = useState<Locale>(() => readInitialLocale());

  // Keep localStorage in sync when locale changes
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // ignore private mode / quota
    }
  }, [locale]);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
  };

  // Inline translation — instant
  const t = (hi: string, en: string) => (locale === "hi" ? hi : en);

  // Centralized translation — instant (translations are bundled)
  const tr = (key: string): string => {
    const keys = key.split(".");
    let result: any = translations;

    for (const k of keys) {
      if (result === undefined || result === null) return key;
      if (Array.isArray(result) && !isNaN(Number(k))) {
        result = result[Number(k)];
      } else if (typeof result === "object" && result[k] !== undefined) {
        result = result[k];
      } else {
        return key;
      }
    }

    if (typeof result === "string") return result;
    if (result && typeof result === "object" && result[locale]) {
      return result[locale];
    }
    return key;
  };

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t, tr }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("useLanguage must be used inside LanguageProvider");
  return value;
}