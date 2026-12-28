import { Alexandria } from "next/font/google";

/** Arabic (and fallback Latin) — swap here to change the Arabic font site-wide. The Latin and heading fonts are in fonts.css. */
export const alexandria = Alexandria({
  subsets: ["arabic", "latin"],
  variable: "--font-alexandria",
  display: "swap",
});

/** The fonts at the top of every page of a language, asked for early so that the text does not change its look while loading. */
export const pageFonts: Record<string, string[]> = {
  ar: ["/fonts/amiri-arabic-700.woff2"],
  en: ["/fonts/outfit-latin.woff2", "/fonts/cormorant-latin.woff2"],
};
