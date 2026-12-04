import { defineRouting } from "next-intl/routing";

export const locales = ["ar", "en"] as const;
export type Locale = (typeof locales)[number];

export const routing = defineRouting({
  locales,
  defaultLocale: "ar",
  localePrefix: "always",
  // Arabic is the default for everyone; visitors switch with the ع / EN toggle.
  localeDetection: false,
});

export const localeDir = (locale: string) => (locale === "ar" ? "rtl" : "ltr");
