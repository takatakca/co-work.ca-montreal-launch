import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { translations, type Lang, type Translations } from "./translations";

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: Translations };
const LanguageContext = createContext<Ctx | null>(null);
const STORAGE_KEY = "cowork.lang";

/** Initial language is inferred from URL (/fr/...) on the client, then overridden
 *  per-route by setLang() from PageShell. localStorage is a secondary hint. */
function detectInitialLang(): Lang {
  if (typeof window === "undefined") return "en";
  if (window.location.pathname.startsWith("/fr")) return "fr";
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "fr") return saved;
  } catch { /* ignore */ }
  return "en";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    setLangState(detectInitialLang());
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { localStorage.setItem(STORAGE_KEY, l); } catch { /* ignore */ }
    if (typeof document !== "undefined") document.documentElement.lang = l;
  }, []);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: translations[lang] as Translations }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useT(): Ctx {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useT must be used inside <LanguageProvider>");
  return ctx;
}
