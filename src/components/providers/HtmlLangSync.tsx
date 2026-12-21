// src/components/providers/HtmlLangSync.tsx — NEW
"use client";

import { useEffect } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";

export default function HtmlLangSync() {
  const { locale } = useLanguage();
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return null;
}