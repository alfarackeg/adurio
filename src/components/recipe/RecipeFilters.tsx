"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ChipRow } from "@/components/product/ProductFilters";
import { UrlQuery, replaceQuery } from "@/components/ui/UrlQuery";

type Option = { slug: string; name: string };
type Query = { use?: string; taste?: string };

/** Recipe cards filtered by drink and taste in place, without loading a page. */
export function RecipeFilters({ recipes, uses, tastes }: { recipes: { id: string; uses: string[]; tastes: string[]; card: ReactNode }[]; uses: Option[]; tastes: Option[] }) {
  const t = useTranslations("recipes");
  const tp = useTranslations("products");
  const [query, setQuery] = useState<Query>({});
  const [fromUrl] = useState(() => (p: URLSearchParams) => {
    const known = (key: string, options: Option[]) => options.find((o) => o.slug === p.get(key))?.slug;
    setQuery({ use: known("use", uses), taste: known("taste", tastes) });
  });
  const change = (patch: Query) => {
    const next = { ...query, ...patch };
    setQuery(next);
    replaceQuery(next);
  };
  const shown = new Set(recipes.filter((r) => (!query.use || r.uses.includes(query.use)) && (!query.taste || r.tastes.includes(query.taste))).map((r) => r.id));
  const filtered = !!(query.use || query.taste);
  return (
    <>
      <UrlQuery onChange={fromUrl} />
      <div className="mb-6 space-y-3">
        {uses.length > 1 && <ChipRow label={tp("filterUse")} all={tp("all")} options={uses} value={query.use} onPick={(use) => change({ use })} />}
        {tastes.length > 1 && <ChipRow label={tp("filterTaste")} all={tp("all")} options={tastes} value={query.taste} onPick={(taste) => change({ taste })} />}
      </div>
      <div className="mb-4 flex min-h-6 items-center justify-between gap-3">
        <p className="eyebrow" role="status">{t("results", { count: shown.size })}</p>
        {filtered && <button type="button" onClick={() => change({ use: undefined, taste: undefined })} className="cursor-pointer text-sm font-semibold text-gold hover:text-gold-soft">{tp("clear")}</button>}
      </div>
      <h2 className="sr-only">{t("title")}</h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {recipes.map((r) => <div key={r.id} hidden={!shown.has(r.id)} className="card-in grid">{r.card}</div>)}
      </div>
      {!shown.size && <p className="rounded-[1.6rem] border border-dashed border-gold/25 p-10 text-center text-ink-muted">{t("noMatch")}</p>}
    </>
  );
}
