"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ChipRow } from "@/components/product/ProductFilters";
import { RecipeCardView, type RecipeCardData } from "./RecipeCardView";
import { UrlQuery, replaceQuery } from "@/components/ui/UrlQuery";

type Option = { slug: string; name: string };
type Query = { use?: string; taste?: string };
/** Cards drawn at a time: there are hundreds, too many for a phone at once. */
const PAGE = 24;

/** Recipe cards filtered by drink and taste in place, without loading a page. */
export function RecipeFilters({ recipes, uses, tastes }: { recipes: { uses: string[]; tastes: string[]; card: RecipeCardData }[]; uses: Option[]; tastes: Option[] }) {
  const t = useTranslations("recipes");
  const tp = useTranslations("products");
  const [query, setQuery] = useState<Query>({});
  const [count, setCount] = useState(PAGE);
  const [fromUrl] = useState(() => (p: URLSearchParams) => {
    const known = (key: string, options: Option[]) => options.find((o) => o.slug === p.get(key))?.slug;
    setQuery({ use: known("use", uses), taste: known("taste", tastes) });
    // Kept in the address, so that Back from a recipe finds the list as long as it was.
    setCount(Math.max(PAGE, Math.min(Number(p.get("show")) || 0, 1000)));
  });
  const change = (patch: Query) => {
    const next = { ...query, ...patch };
    setQuery(next);
    setCount(PAGE);
    replaceQuery({ ...next, show: undefined });
  };
  const more = () => {
    setCount(count + PAGE);
    replaceQuery({ show: String(count + PAGE) });
  };
  const shown = recipes.filter((r) => (!query.use || r.uses.includes(query.use)) && (!query.taste || r.tastes.includes(query.taste)));
  const filtered = !!(query.use || query.taste);
  return (
    <>
      <UrlQuery onChange={fromUrl} />
      <div className="mb-6 space-y-3">
        {uses.length > 1 && <ChipRow label={tp("filterUse")} all={tp("all")} options={uses} value={query.use} onPick={(use) => change({ use })} />}
        {tastes.length > 1 && <ChipRow label={tp("filterTaste")} all={tp("all")} options={tastes} value={query.taste} onPick={(taste) => change({ taste })} />}
      </div>
      <div className="mb-4 flex min-h-6 items-center justify-between gap-3">
        <p className="eyebrow" role="status">{t("results", { count: shown.length })}</p>
        {filtered && <button type="button" onClick={() => change({ use: undefined, taste: undefined })} className="cursor-pointer text-sm font-semibold text-gold hover:text-gold-soft">{tp("clear")}</button>}
      </div>
      <h2 className="sr-only">{t("title")}</h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.slice(0, count).map(({ card }) => <div key={card.slug} className="card-in grid"><RecipeCardView r={card} /></div>)}
      </div>
      {shown.length > count && (
        <div className="mt-10 text-center">
          <button type="button" onClick={more} className="inline-flex h-12 cursor-pointer items-center rounded-pill border border-gold/50 px-8 font-semibold text-gold-soft transition hover:border-gold hover:bg-gold/10">{t("showMore", { count: Math.min(PAGE, shown.length - count) })}</button>
        </div>
      )}
      {!shown.length && <p className="rounded-[1.6rem] border border-dashed border-gold/25 p-10 text-center text-ink-muted">{t("noMatch")}</p>}
    </>
  );
}
