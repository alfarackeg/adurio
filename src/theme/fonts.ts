import { Alexandria, Amiri, Cormorant_Garamond, Outfit } from "next/font/google";

/** Arabic (and fallback Latin) — swap here to change the Arabic font site-wide. */
export const alexandria = Alexandria({
  subsets: ["arabic", "latin"],
  variable: "--font-alexandria",
  display: "swap",
});

/** English — swap here to change the Latin font site-wide. */
export const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

/** Display serif for headings (classic luxury) — English. */
export const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

/** Display serif for headings — Arabic. */
export const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});
