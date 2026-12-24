"use client";

import React, { createContext, useContext, useEffect, useSyncExternalStore } from "react";
import { COPY, Lang } from "@/lib/i18n";

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  snowEnabled: boolean;
  toggleSnow: () => void;
  t: (typeof COPY)[Lang];
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (typeof window !== "undefined") {
    window.addEventListener("storage", listener);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", listener);
    }
  };
}

function notify() {
  listeners.forEach((l) => l());
}

function getLangSnapshot(): Lang {
  try {
    const saved = localStorage.getItem("ss_lang");
    if (saved === "en" || saved === "ar") return saved;
  } catch {
    // ignore
  }
  return "ar";
}

function getSnowSnapshot(): boolean {
  try {
    return localStorage.getItem("ss_snow") !== "off";
  } catch {
    return true;
  }
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore<Lang>(subscribe, getLangSnapshot, () => "ar");
  const snowEnabled = useSyncExternalStore<boolean>(
    subscribe,
    getSnowSnapshot,
    () => true
  );

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const setLang = (next: Lang) => {
    try {
      localStorage.setItem("ss_lang", next);
    } catch {
      // ignore
    }
    notify();
  };

  const toggleLang = () => setLang(lang === "ar" ? "en" : "ar");

  const toggleSnow = () => {
    try {
      localStorage.setItem("ss_snow", snowEnabled ? "off" : "on");
    } catch {
      // ignore
    }
    notify();
  };

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        snowEnabled,
        toggleSnow,
        t: COPY[lang],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return ctx;
}
