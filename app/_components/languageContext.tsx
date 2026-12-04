"use client";
import { createContext, useContext, useEffect, useState } from "react";
import {
  Language,
  TranslateFunction,
  getSavedLanguage,
  saveLanguage,
  translate,
} from "../_lib/translations";

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: TranslateFunction;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("mn");

  useEffect(() => {
    setLanguageState(getSavedLanguage());
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = translate(language, "app.name");
  }, [language]);

  const setLanguage = (newLanguage: Language) => {
    setLanguageState(newLanguage);
    saveLanguage(newLanguage);
  };

  const t: TranslateFunction = (key, values) => translate(language, key, values);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used inside LanguageProvider");
  return context;
}
