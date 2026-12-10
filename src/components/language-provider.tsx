"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Globe } from "lucide-react";
import {
  Language,
  TranslationKey,
  translateDynamicValue,
  translateKey,
} from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: TranslationKey) => string;
  td: (rawValue?: string | null) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  t: (key) => translateKey("en", key),
  td: (rawValue) => rawValue || "",
});

const STORAGE_KEY = "retailpro-lang";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("en");

  useEffect(() => {
    const syncFromStorage = () => {
      const saved = localStorage.getItem(STORAGE_KEY);
      const next: Language = saved === "ne" ? "ne" : "en";
      setLangState((prev) => (prev === next ? prev : next));
      document.documentElement.lang = next;
    };

    syncFromStorage();

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY || e.key === null) {
        syncFromStorage();
      }
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", syncFromStorage);
    document.addEventListener("visibilitychange", syncFromStorage);

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", syncFromStorage);
      document.removeEventListener("visibilitychange", syncFromStorage);
    };
  }, []);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    localStorage.setItem(STORAGE_KEY, next);
    document.documentElement.lang = next;
  }, []);

  const t = useCallback(
    (key: TranslationKey) => translateKey(lang, key),
    [lang]
  );

  const td = useCallback(
    (rawValue?: string | null) => translateDynamicValue(lang, rawValue),
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, td }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export const useTranslation = useLanguage;

export function LanguageToggle({ className }: { className?: string }) {
  const { lang, setLang } = useLanguage();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentLang: Language = mounted ? lang : "en";

  return (
    <div
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-2 text-xs font-medium text-[#1A1A1A] shrink-0",
        className
      )}
    >
      <Globe className="h-3.5 w-3.5 text-[#FF4B26] shrink-0" />
      <select
        aria-label="Select language"
        title="Select language"
        value={currentLang}
        onChange={(e) => setLang(e.target.value as Language)}
        className="bg-transparent text-xs font-medium text-current focus:outline-none cursor-pointer pr-1"
      >
        <option value="en">English</option>
        <option value="ne">नेपाली</option>
      </select>
    </div>
  );
}
