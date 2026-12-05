import { getLocale, getTranslations } from "next-intl/server";
import { clsx } from "clsx";
import { Link } from "@/i18n/navigation";
import type { CategoryDTO, ProductCardDTO, TasteDTO } from "@/lib/catalog";
import { filterProducts, type ProductQuery } from "@/lib/product-filter";
import { L } from "@/lib/format";
import { SearchIcon } from "@/components/ui/icons";
import { ProductCard, ProductGrid } from "./ProductCard";

/**
 * Filters (line, taste, search, sort) as plain links and a GET form, so they work without JavaScript
 * and every filtered view has a shareable URL.
 */
export async function ProductBrowser({
  products, categories, tastes, query, basePath, showLines = true,
}: { products: ProductCardDTO[]; categories: CategoryDTO[]; tastes: TasteDTO[]; query: ProductQuery; basePath: string; showLines?: boolean }) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("products")]);
  const list = filterProducts(products, query, locale);
  const href = (patch: Partial<ProductQuery>) => {
    const next = { ...query, ...patch };
    const sp = new URLSearchParams(Object.entries(next).filter(([k, v]) => v && !(showLines === false && k === "line")) as [string, string][]);
    const s = sp.toString();
    return `${basePath}${s ? `?${s}` : ""}`;
  };
  const usedTastes = tastes.filter((g) => products.some((p) => p.tastes.includes(g.slug)));
  const chip = (active: boolean) => clsx("inline-flex h-9 shrink-0 items-center rounded-pill border px-4 text-sm font-semibold transition-colors", active ? "border-gold bg-gold/15 text-gold-soft shadow-[0_0_24px_-6px_rgb(212_163_90/.6)]" : "border-white/10 bg-white/[0.03] text-ink-muted hover:border-gold/60 hover:text-ink");

  return (
    <div>
      <div className="glass z-20 lg:sticky lg:top-[calc(var(--header-h)+0.75rem)] space-y-3 rounded-[1.6rem] p-4 sm:p-5">
        <form action={basePath.startsWith("/") ? `/${locale}${basePath}` : basePath} className="flex flex-wrap gap-2" role="search">
          {query.line && showLines && <input type="hidden" name="line" value={query.line} />}
          {query.taste && <input type="hidden" name="taste" value={query.taste} />}
          <label className="relative min-w-48 flex-1">
            <span className="sr-only">{t("searchLabel")}</span>
            <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-ink-muted" />
            <input name="q" defaultValue={query.q} type="search" placeholder={t("searchLabel")} className="h-11 w-full rounded-pill border border-white/10 bg-black/30 ps-10 pe-4 outline-none transition focus:border-gold focus:shadow-[0_0_0_4px_rgb(212_163_90/.12)]" />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <span className="sr-only">{t("sort")}</span>
            <select name="sort" defaultValue={query.sort ?? ""} className="h-11 rounded-pill border border-white/10 bg-black/30 px-4 outline-none transition focus:border-gold">
              <option value="">{t("sortFeatured")}</option>
              <option value="name">{t("sortName")}</option>
              <option value="price-asc">{t("sortPriceLow")}</option>
              <option value="price-desc">{t("sortPriceHigh")}</option>
            </select>
          </label>
          <button className="lux-btn" style={{ height: "2.75rem" }}>{t("searchLabel")}</button>
        </form>
        {showLines && categories.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="shrink-0 text-xs font-semibold tracking-[0.2em] text-gold uppercase rtl:tracking-normal">{t("filterLine")}:</span>
            <Link href={href({ line: undefined })} className={chip(!query.line)}>{t("all")}</Link>
            {categories.map((c) => <Link key={c.slug} href={href({ line: c.slug })} className={chip(query.line === c.slug)}>{L(c.name, locale)}</Link>)}
          </div>
        )}
        {usedTastes.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="shrink-0 text-xs font-semibold tracking-[0.2em] text-gold uppercase rtl:tracking-normal">{t("filterTaste")}:</span>
            <Link href={href({ taste: undefined })} className={chip(!query.taste)}>{t("all")}</Link>
            {usedTastes.map((g) => <Link key={g.slug} href={href({ taste: g.slug })} className={chip(query.taste === g.slug)}>{L(g.name, locale)}</Link>)}
          </div>
        )}
      </div>
      <div className="mt-6 mb-4 flex items-center justify-between gap-3">
        <p className="eyebrow" role="status">{t("results", { count: list.length })}</p>
        {(query.q || query.taste || (showLines && query.line) || query.sort) && <Link href={basePath} className="text-sm font-semibold text-gold hover:text-gold-soft">{t("clear")}</Link>}
      </div>
      {list.length ? (
        <ProductGrid>{list.map((p, i) => <ProductCard key={p.id} p={p} priority={i < 4} />)}</ProductGrid>
      ) : (
        <p className="rounded-[1.6rem] border border-dashed border-gold/25 p-10 text-center text-ink-muted">{t("empty")}</p>
      )}
    </div>
  );
}
