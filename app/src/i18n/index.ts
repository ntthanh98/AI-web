import { useCallback, useEffect, useState } from "react";
import type { Locale } from "../machine/types";
import { en } from "./en";
import { readLocale, writeLocale } from "./storage";
import { vi, type Dict } from "./vi";
import { zh } from "./zh";

export const dicts: Record<Locale, Dict> = { vi, en, zh };

export const LOCALES: { id: Locale; label: string }[] = [
  { id: "vi", label: "Tiếng Việt" },
  { id: "en", label: "English" },
  { id: "zh", label: "简体中文" },
];

export function translate(locale: Locale, key: string): string {
  const dict = dicts[locale] as Record<string, string>;
  return dict[key] ?? (dicts.vi as Record<string, string>)[key] ?? key;
}

export function useI18n() {
  const [locale, setLocaleState] = useState<Locale>(() => readLocale());

  useEffect(() => {
    document.documentElement.lang = locale;
    writeLocale(locale);
  }, [locale]);

  const setLocale = useCallback((next: Locale) => setLocaleState(next), []);
  const t = useCallback((key: string) => translate(locale, key), [locale]);

  return { locale, setLocale, t };
}

export { readLocale, writeLocale };
