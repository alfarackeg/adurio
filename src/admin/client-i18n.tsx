"use client";

import { createContext, useContext, type ReactNode } from "react";
import { adminAr } from "./i18n-dict";

const Ctx = createContext<"ar" | "en">("ar");

export function AdminI18nProvider({ locale, children }: { locale: "ar" | "en"; children: ReactNode }) {
  return <Ctx.Provider value={locale}>{children}</Ctx.Provider>;
}

export function useAT() {
  const locale = useContext(Ctx);
  return (key: string) => (locale === "ar" ? adminAr[key] ?? key : key);
}

export const useAdminLocale = () => useContext(Ctx);
