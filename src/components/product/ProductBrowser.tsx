import { getLocale } from "next-intl/server";
import type { CategoryDTO, ProductCardDTO, TasteDTO } from "@/lib/catalog";
import { filterProducts, toFilterItem } from "@/lib/product-filter";
import { USES } from "@/lib/uses";
import { L } from "@/lib/format";
import { ProductCard } from "./ProductCard";
import { ProductFilters } from "./ProductFilters";

/**
 * Product grid with filters (line, taste, search, sort). The page is static and holds every card;
 * ProductFilters shows and hides them in the browser, so filtering never waits for the server or moves the page.
 */
export async function ProductBrowser({
  products, categories, tastes, showLines = true,
}: { products: ProductCardDTO[]; categories: CategoryDTO[]; tastes: TasteDTO[]; showLines?: boolean }) {
  const locale = await getLocale();
  const items = products.map(toFilterItem);
  const first = new Set(filterProducts(items, {}, locale).slice(0, 4).map((p) => p.id));
  return (
    <ProductFilters
      items={items}
      cards={Object.fromEntries(products.map((p) => [p.id, <ProductCard key={p.id} p={p} priority={first.has(p.id)} />]))}
      lines={showLines && categories.length > 1 ? categories.map((c) => ({ slug: c.slug, name: L(c.name, locale) })) : []}
      uses={USES.filter((u) => products.some((p) => p.uses.includes(u.slug))).map((u) => ({ slug: u.slug, name: L(u.name, locale) }))}
      tastes={tastes.filter((g) => products.some((p) => p.tastes.includes(g.slug))).map((g) => ({ slug: g.slug, name: L(g.name, locale) }))}
    />
  );
}
