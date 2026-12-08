import { useCallback, useEffect } from "react";
import { vi } from "./vi";

const dict = vi as Record<string, string>;

export function translate(key: string): string {
  return dict[key] ?? key;
}

export function useI18n() {
  useEffect(() => {
    document.documentElement.lang = "vi";
  }, []);

  const t = useCallback((key: string) => translate(key), []);

  return { t };
}
