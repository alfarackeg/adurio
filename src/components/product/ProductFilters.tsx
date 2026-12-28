"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { filterProducts, type FilterItem, type ProductQuery } from "@/lib/product-filter";
import { SearchIcon } from "@/components/ui/icons";
import { UrlQuery, chipClass, replaceQuery } from "@/components/ui/UrlQuery";
import { ProductGrid } from "./ProductGrid";

type Option = { slug: string; name: string };
const KEYS = ["line", "use", "taste", "q", "sort"] as const;

export function ProductFilters({ items, cards, lines, uses, tastes }: { items: FilterItem[]; cards: Record<string, ReactNode>; lines: Option[]; uses: Option[]; tastes: Option[] }) {
  const t = useTranslations("products");
  const locale = useLocale();
  const [query, setQuery] = useState<ProductQuery>({});
  const [touched, setTouched] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined);
  const align = useRef(false);

  const fromUrl = useCallback((params: URLSearchParams) => {
    clearTimeout(typing.current);
    setQuery(Object.fromEntries(KEYS.map((k) => [k, params.get(k)?.slice(0, 100) || undefined])));
  }, []);
  useEffect(() => () => clearTimeout(typing.current), []);

  const change = (patch: Partial<ProductQuery>) => {
    const next = { ...query, ...patch };
    align.current = true;
    setTouched(true);
    setQuery(next);
    clearTimeout(typing.current);
    // While typing, the address follows once the visitor pauses.
    typing.current = setTimeout(() => replaceQuery({ ...next, q: next.q?.trim() }), "q" in patch ? 400 : 0);
  };

  const list = useMemo(() => filterProducts(items, query, locale), [items, query, locale]);
  const shown = new Set(list.map((p) => p.id));
  const hidden = items.filter((p) => !shown.has(p.id));

  const hasPrices = items.some((p) => p.price != null);

  // The page stays where it is. Only someone deep in the old list is brought to the top of the new one, right under the filters.
  useLayoutEffect(() => {
    const box = results.current;
    if (!box || !bar.current || !align.current) return;
    align.current = false;
    const under = parseFloat(getComputedStyle(bar.current).top) + bar.current.offsetHeight;
    // Room for the new list to reach the filters even when it is short.
    box.style.minHeight = `${window.innerHeight - under}px`;
    const top = box.getBoundingClientRect().top + window.scrollY - under;
    if (window.scrollY > top) window.scrollTo({ top, behavior: "instant" });
    else box.style.minHeight = "";
  }, [query]);

  // Only the last row of filters stays on screen; the rows before it tuck away under the header.
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const row = el.lastElementChild as HTMLElement;
      el.style.setProperty("--tuck", `${Math.max(0, row.offsetTop - 12)}px`);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div id="list" className="scroll-mt-[calc(var(--header-h)+0.5rem)]">
      <UrlQuery onChange={fromUrl} />
      <div ref={bar} className="sticky top-[calc(var(--header-h)+0.5rem-var(--tuck,0px))] z-20 space-y-3 rounded-[1.6rem] border border-gold/20 bg-(--c-pop) p-4 shadow-[0_24px_40px_-24px_rgb(var(--shade)/.9)] lg:p-5">
        <form className="flex flex-wrap gap-2" role="search" onSubmit={(e) => { e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur(); }}>
          <label className="relative min-w-40 flex-1">
            <span className="sr-only">{t("searchLabel")}</span>
            <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-ink-muted" />
            <input value={query.q ?? ""} onChange={(e) => change({ q: e.target.value || undefined })} type="search" enterKeyHint="search" maxLength={100} placeholder={t("searchLabel")} className="h-11 w-full rounded-pill border border-white/10 bg-black/30 ps-10 pe-4 outline-none transition focus:border-gold focus:shadow-[0_0_0_4px_rgb(var(--gleam)/.12)]" />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <span className="sr-only">{t("sort")}</span>
            <select value={query.sort ?? ""} onChange={(e) => change({ sort: e.target.value || undefined })} className="h-11 rounded-pill border border-white/10 bg-black/30 px-4 outline-none transition focus:border-gold max-sm:w-32">
              <option value="">{t("sortFeatured")}</option>
              <option value="name">{t("sortName")}</option>
              {hasPrices && <option value="price-asc">{t("sortPriceLow")}</option>}
              {hasPrices && <option value="price-desc">{t("sortPriceHigh")}</option>}
            </select>
          </label>
        </form>
        {lines.length > 0 && <ChipRow label={t("filterLine")} all={t("all")} options={lines} value={query.line} onPick={(line) => change({ line })} />}
        {uses.length > 1 && <ChipRow label={t("filterUse")} all={t("all")} options={uses} value={query.use} onPick={(use) => change({ use })} />}
        {tastes.length > 1 && <ChipRow label={t("filterTaste")} all={t("all")} options={tastes} value={query.taste} onPick={(taste) => change({ taste })} />}
      </div>
      <div ref={results} className="pt-6">
        <div className="mb-4 flex min-h-6 items-center justify-between gap-3">
          <p className="eyebrow" role="status">{t("results", { count: list.length })}</p>
          {KEYS.some((k) => query[k]) && <button type="button" onClick={() => change({ line: undefined, use: undefined, taste: undefined, q: undefined, sort: undefined })} className="text-sm font-semibold text-gold hover:text-gold-soft">{t("clear")}</button>}
        </div>
        <h2 className="sr-only">{t("title")}</h2>
        {/* Hidden cards stay in the page, so their photos are there at once when they come back. */}
        <ProductGrid>
          {[...list, ...hidden].map((p) => (
            <div key={p.id} hidden={!shown.has(p.id)} className={`grid ${touched ? "card-in" : ""}`}>{cards[p.id]}</div>
          ))}
        </ProductGrid>
        {!list.length && <p className="rounded-[1.6rem] border border-dashed border-gold/25 p-10 text-center text-ink-muted">{t("empty")}</p>}
      </div>
    </div>
  );
}

export function ChipRow({ label, all, options, value, onPick }: { label: string; all: string; options: Option[]; value?: string; onPick: (slug?: string) => void }) {
  const row = useRef<HTMLDivElement>(null);
  // Brings the chosen chip fully into the row, moving only the row.
  useEffect(() => {
    const box = row.current;
    const chip = box?.querySelector("[aria-pressed=true]");
    if (!box || !chip) return;
    const a = chip.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    if (a.left < b.left + 16 || a.right > b.right - 16) box.scrollBy({ left: a.left + a.width / 2 - (b.left + b.width / 2), behavior: "smooth" });
  }, [value]);
  return (
    <div ref={row} className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0" role="group" aria-label={label}>
      <span className="shrink-0 text-xs font-semibold tracking-[0.2em] text-gold uppercase rtl:tracking-normal">{label}:</span>
      {[{ slug: undefined, name: all }, ...options].map((o) => (
        <button key={o.slug ?? ""} type="button" aria-pressed={value === o.slug} className={chipClass(value === o.slug)} onClick={() => onPick(o.slug)}>{o.name}</button>
      ))}
    </div>
  );
}
