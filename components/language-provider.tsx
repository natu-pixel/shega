"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type SiteLanguage = "en" | "am";
const LanguageContext = createContext<{ language: SiteLanguage; setLanguage: (language: SiteLanguage) => void }>({ language: "en", setLanguage: () => {} });

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<SiteLanguage>("en");
  useEffect(() => { const saved = localStorage.getItem("shega-language"); if (saved === "am") setLanguage("am"); }, []);
  function changeLanguage(next: SiteLanguage) { localStorage.setItem("shega-language", next); setLanguage(next); document.documentElement.lang = next; document.documentElement.dir = "ltr"; }
  return <LanguageContext.Provider value={{ language, setLanguage: changeLanguage }}>{children}</LanguageContext.Provider>;
}

export function useSiteLanguage() { return useContext(LanguageContext); }
