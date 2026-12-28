import type { ProductCardDTO } from "./catalog";
import { fromPrice } from "./format";

export type ProductQuery = { line?: string; use?: string; taste?: string; q?: string; sort?: string };
/** What filtering needs to know about a product; small enough to send to the browser for the whole list. */
export type FilterItem = Pick<ProductCardDTO, "id" | "line" | "lineName" | "name" | "featured" | "tastes" | "uses"> & { price: number | null; hasPhoto: boolean };

export const toFilterItem = (p: ProductCardDTO): FilterItem => ({
  id: p.id, line: p.line, lineName: p.lineName, name: p.name, featured: p.featured, tastes: p.tastes, uses: p.uses, price: fromPrice(p.variants), hasPhoto: !!p.image,
});

const norm = (s: string) =>
  s.toLowerCase().normalize("NFKC").replace(/[أإآ]/g, "ا").normalize("NFKD").replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, "")
    .replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/\s+/g, " ").trim();

/** Other words people use for each line, whatever its name is in the admin. */
const LINE_WORDS: Record<string, string> = {
  syrups: "سيرب سيروب شراب syrup sirup",
  "pure-sauces": "صوص بيور بيوريه sauce puree pure",
  toppings: "توبينج توبنج صوص topping sauce",
  "frappe-mix": "فرابيه فرابية frappe",
};

/** Words without their vowels and doubled letters, so مانجا finds مانجو, شكولاته finds شوكولاتة and vanila finds vanilla. */
const bones = (word: string) => word.replace(/^ال(?=..)/, "").replace(/[اويهءئؤ]/g, "").replace(/(?<=[a-z])[aeiouy]/g, "").replace(/([a-z])\1+/g, "$1");

/** Finds products by name or line, forgiving spelling. */
export function search<T extends Pick<FilterItem, "name" | "line" | "lineName">>(list: T[], q: string): T[] {
  const words = norm(q).split(" ").filter(Boolean);
  const hay = new Map(list.map((p) => [p, norm(`${p.name.ar} ${p.name.en} ${p.lineName.ar} ${p.lineName.en} ${LINE_WORDS[p.line] ?? ""}`)]));
  const exact = list.filter((p) => words.every((w) => hay.get(p)!.includes(w)));
  if (exact.length) return exact;
  return list.filter((p) => {
    const parts = hay.get(p)!.split(" ").map(bones);
    return words.every((w) => {
      const b = bones(w);
      return hay.get(p)!.includes(w) || (b.length >= (/[a-z]/.test(b) ? 3 : 2) && parts.some((x) => x.startsWith(b)));
    });
  });
}

export function filterProducts<T extends FilterItem>(all: T[], q: ProductQuery, locale: string): T[] {
  let list = all;
  if (q.line) list = list.filter((p) => p.line === q.line);
  if (q.use) list = list.filter((p) => p.uses.includes(q.use!));
  if (q.taste) list = list.filter((p) => p.tastes.includes(q.taste!));
  if (q.q?.trim()) list = search(list, q.q);
  const name = (p: T) => (locale === "ar" ? p.name.ar : p.name.en);
  const price = (p: T, dir: 1 | -1) => p.price ?? (dir === 1 ? Infinity : -Infinity);
  switch (q.sort) {
    case "name": return [...list].sort((a, b) => name(a).localeCompare(name(b), locale));
    case "price-asc": return [...list].sort((a, b) => price(a, 1) - price(b, 1) || 0);
    case "price-desc": return [...list].sort((a, b) => price(b, -1) - price(a, -1) || 0);
    // Products still waiting for a photo close the list.
    default: return [...list].sort((a, b) => Number(b.hasPhoto) - Number(a.hasPhoto) || Number(b.featured) - Number(a.featured));
  }
}
