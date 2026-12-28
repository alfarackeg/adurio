"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { UrlQuery, chipClass, replaceQuery } from "@/components/ui/UrlQuery";

const KINDS = { drinks: "DRINK", desserts: "DESSERT" } as const;
type Kind = keyof typeof KINDS;

/** Recipe cards with an All / Drinks / Desserts switch that works in place, without loading a page. */
export function RecipeFilters({ recipes }: { recipes: { id: string; kind: "DRINK" | "DESSERT"; card: ReactNode }[] }) {
  const t = useTranslations("recipes");
  const [kind, setKind] = useState<Kind>();
  const [fromUrl] = useState(() => (p: URLSearchParams) => {
    const k = p.get("kind");
    setKind(k === "drinks" || k === "desserts" ? k : undefined);
  });
  const pick = (k?: Kind) => { setKind(k); replaceQuery({ kind: k }); };
  const hasBoth = new Set(recipes.map((r) => r.kind)).size > 1;
  return (
    <>
      <UrlQuery onChange={fromUrl} />
      {hasBoth && (
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label={t("title")}>
          <button type="button" aria-pressed={!kind} className={chipClass(!kind)} onClick={() => pick()}>{t("all")}</button>
          <button type="button" aria-pressed={kind === "drinks"} className={chipClass(kind === "drinks")} onClick={() => pick("drinks")}>{t("drinks")}</button>
          <button type="button" aria-pressed={kind === "desserts"} className={chipClass(kind === "desserts")} onClick={() => pick("desserts")}>{t("desserts")}</button>
        </div>
      )}
      <h2 className="sr-only">{t("title")}</h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {recipes.map((r) => <div key={r.id} hidden={!!kind && r.kind !== KINDS[kind]} className="card-in grid">{r.card}</div>)}
      </div>
    </>
  );
}
