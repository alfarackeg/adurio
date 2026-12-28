import type { Localized } from "@/config/site";

/** Western digits in both languages, like the rest of the site. */
export function formatPrice(n: number, locale: string, currency: Localized) {
  const num = n.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return `${num} ${locale === "ar" ? currency.ar : currency.en}`;
}

/** Lowest known price across variants, or null when none is set. */
export function fromPrice(variants: { price: number | null }[]) {
  const prices = variants.map((v) => v.price).filter((p): p is number => p != null);
  return prices.length ? Math.min(...prices) : null;
}

export const L = (v: Localized | null | undefined, locale: string) => (v ? (locale === "ar" ? v.ar : v.en) || v.ar || "" : "");

/** One line of at most `max` letters for a search result, cut between words. */
export function clip(text: string, max = 155) {
  const line = text.replace(/\s+/g, " ").trim();
  return line.length <= max ? line : `${line.slice(0, max).replace(/[\s،,]+\S*$/, "")}…`;
}
