import { Alexandria, Outfit } from "next/font/google";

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
