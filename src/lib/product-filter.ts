import type { ProductCardDTO } from "./catalog";
import { fromPrice } from "./format";

export type ProductQuery = { line?: string; taste?: string; q?: string; sort?: string };

const norm = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[ً-ٰٟ]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/\s+/g, " ").trim();

export function filterProducts(all: ProductCardDTO[], q: ProductQuery, locale: string) {
  let list = all;
  if (q.line) list = list.filter((p) => p.line === q.line);
  if (q.taste) list = list.filter((p) => p.tastes.includes(q.taste!));
  if (q.q) {
    const words = norm(q.q).split(" ").filter(Boolean);
    list = list.filter((p) => {
      const hay = norm(`${p.name.ar} ${p.name.en} ${p.lineName.ar} ${p.lineName.en}`);
      return words.every((w) => hay.includes(w));
    });
  }
  const name = (p: ProductCardDTO) => (locale === "ar" ? p.name.ar : p.name.en);
  const price = (p: ProductCardDTO, dir: 1 | -1) => fromPrice(p.variants) ?? (dir === 1 ? Infinity : -Infinity);
  switch (q.sort) {
    case "name": return [...list].sort((a, b) => name(a).localeCompare(name(b), locale));
    case "price-asc": return [...list].sort((a, b) => price(a, 1) - price(b, 1));
    case "price-desc": return [...list].sort((a, b) => price(b, -1) - price(a, -1));
    default: return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }
}
