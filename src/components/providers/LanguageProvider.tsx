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

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("hi");

  useEffect(() => {
    const saved = window.localStorage.getItem("mahasabha-locale");
    if (saved === "hi" || saved === "en") setLocaleState(saved);
  }, []);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    window.localStorage.setItem("mahasabha-locale", next);
  };

  // 1. Inline translation (Simple & Fast)
  const t = (hi: string, en: string) => (locale === "hi" ? hi : en);

  // 2. Advanced centralized translation
  const tr = (key: string): string => {
    // Split the key by dots: "updates.noticesList.0.titleHi" => ["updates", "noticesList", "0", "titleHi"]
    const keys = key.split(".");
    let result: any = translations;

    for (const k of keys) {
      if (result === undefined || result === null) return key;

      // Handle Array indexing (e.g., "0", "1", "2")
      if (Array.isArray(result) && !isNaN(Number(k))) {
        result = result[Number(k)];
      } 
      // Handle Object keys
      else if (typeof result === "object" && result[k] !== undefined) {
        result = result[k];
      } 
      // Key not found
      else {
        return key;
      }
    }

    // If the final result is a plain string, return it directly
    if (typeof result === "string") {
      return result;
    }

    // If the final result is an object with `hi` and `en` keys, return the correct one
    if (result && typeof result === "object" && result[locale]) {
      return result[locale];
    }

    // Fallback: return the raw key if nothing matches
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