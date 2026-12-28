import "server-only";
import type { Localized } from "@/config/site";
import { BEST_SELLERS, NEW_PRODUCTS, PRICES, SIZES } from "../../prisma/price-list";
import { USES as USE_NAMES, lineCopy } from "../../prisma/seed-data";
import type { ImageDTO, ProductDTO, VariantDTO } from "./catalog";
import { newPhotos } from "./new-photos";
import { usesOf } from "./uses";

/** Production reads prices from the database, where the seed loads the list once. Everywhere else the list is laid over what the database holds. */
const ON = process.env.VERCEL_ENV !== "production";

const L = (ar: string, en: string): Localized => ({ ar, en });
type Line = { slug: string; name: Localized };

/** Fills in the size and price of a product's first variant from the list. A price typed in the admin always wins. */
export function withListPrice(line: string, slug: string, variants: VariantDTO[]): VariantDTO[] {
  const price = ON ? PRICES[line]?.[slug] : undefined;
  if (price === undefined || variants.some((v) => v.price !== null)) return variants;
  return variants.map((v, i) => (i === 0 ? { ...v, price, label: L(SIZES[line].ar, SIZES[line].en) } : v));
}

/** Whether a product is a best seller: the list's choice on previews, the admin's star on production. */
export const isFeatured = (line: string, slug: string, starred: boolean) => (ON ? BEST_SELLERS.includes(`${line}/${slug}`) : starred);

/** Products on the list that are not in the database yet. `have` holds the slugs the line already has. */
export function listProducts(line: Line, have: Set<string>, order = 1000): ProductDTO[] {
  if (!ON) return [];
  return (NEW_PRODUCTS[line.slug] ?? []).filter((p) => !have.has(p.slug)).map((p, i) => {
    const id = `list-${line.slug}-${p.slug}`;
    const photo = newPhotos[`${line.slug}/${p.slug}`];
    const image: ImageDTO | null = photo ? { id: `new-${id}`, alt: L(p.ar, p.en), kind: "CUTOUT", ...photo } : null;
    const copy = lineCopy[line.slug];
    const best = L(p.uses.map((u) => USE_NAMES[u][0]).join("، "), p.uses.map((u) => USE_NAMES[u][1]).join(", "));
    return {
      id, slug: p.slug, line: line.slug, lineName: line.name, name: L(p.ar, p.en), color: p.color, image, images: image ? [image] : [],
      variants: [{ id: `${id}-v`, label: L(SIZES[line.slug].ar, SIZES[line.slug].en), price: PRICES[line.slug][p.slug], sku: "" }],
      featured: BEST_SELLERS.includes(`${line.slug}/${p.slug}`), sugarFree: false, tastes: p.tastes, uses: usesOf(best.en, best.ar), sortOrder: order + i,
      description: L(copy.ar(p), copy.en(p)), bestUsedIn: best, amazonUrl: null,
      seoTitle: L(copy.seoAr(p), copy.seoEn(p)), seoDesc: L("", ""), pairsWith: [], recipes: [], updatedAt: "2026-12-28T00:00:00.000Z",
    };
  });
}

/** How many millilitres one piece holds, for the cup-cost sums. */
export const pieceMl = (line: string, slug: string) => (PRICES[line]?.[slug] ? SIZES[line].ml ?? null : null);
export const onList = (line: string, slug: string) => PRICES[line]?.[slug] !== undefined;
