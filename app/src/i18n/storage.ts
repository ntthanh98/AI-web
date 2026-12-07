import type { Locale } from "../machine/types";

const KEY = "mochi.locale";
const SUPPORTED: Locale[] = ["vi", "en", "zh"];

export function readLocale(): Locale {
  try {
    const value = localStorage.getItem(KEY);
    if (value && (SUPPORTED as string[]).includes(value)) return value as Locale;
  } catch {
    // storage can be blocked (private mode, embedded webviews)
  }
  return "vi";
}

export function writeLocale(locale: Locale): void {
  try {
    localStorage.setItem(KEY, locale);
  } catch {
    // storage can be blocked; the app still works for this session
  }
}
