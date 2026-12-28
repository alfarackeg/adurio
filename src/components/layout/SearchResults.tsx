"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { search } from "@/lib/product-filter";

type Text = { ar: string; en: string };
type Index = {
  products: { line: string; slug: string; name: Text; lineName: Text; color: string; image: string | null }[];
  recipes: { slug: string; title: Text }[];
};
let loaded: Promise<Index> | undefined;
const load = () => (loaded ??= fetch("/api/search").then((r) => (r.ok ? r.json() : Promise.reject(r.status))).catch((e) => { loaded = undefined; throw e; }));

/** Products and recipes that match while the visitor is still typing. Without the list (offline) the search button still works. */
export function SearchResults({ q, onPick }: { q: string; onPick: () => void }) {
  const t = useTranslations();
  const locale = useLocale();
  const [index, setIndex] = useState<Index>();
  useEffect(() => {
    let live = true;
    load().then((i) => live && setIndex(i), () => {});
    return () => { live = false; };
  }, []);
  const query = q.trim();
  if (!index || !query) return null;
  const say = (v: Text) => (locale === "ar" ? v.ar : v.en) || v.ar;
  const found = search(index.products, query);
  const recipes = search(index.recipes.map((r) => ({ ...r, name: r.title, line: "", lineName: { ar: "", en: "" } })), query).slice(0, 3);
  return (
    <div className="glass mx-auto mt-3 max-h-[min(60dvh,30rem)] max-w-2xl overflow-y-auto overscroll-contain rounded-[1.6rem] !bg-(--c-pop) p-2 shadow-[0_30px_80px_-20px_rgb(var(--shade)/.9)]">
      <p role="status" className="eyebrow px-3 pt-2 pb-1">{t("products.results", { count: found.length })}</p>
      <ul>
        {found.slice(0, 6).map((p) => (
          <li key={`${p.line}/${p.slug}`}>
            <Link href={`/products/${p.line}/${p.slug}`} onClick={onPick} className="flex items-center gap-4 rounded-2xl p-2 transition-colors hover:bg-white/[0.05]">
              <span className="relative h-14 w-12 shrink-0 overflow-hidden rounded-xl" style={{ background: `radial-gradient(circle at 50% 80%, color-mix(in oklab, ${p.color} var(--pool-55), transparent), var(--c-tile) 80%)` }}>
                {p.image && <Image src={p.image} alt="" fill sizes="48px" className="object-contain p-1" />}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-bold">{say(p.name)}</span>
                <span className="block truncate text-sm text-ink-muted">{say(p.lineName)}</span>
              </span>
            </Link>
          </li>
        ))}
        {recipes.map((r) => (
          <li key={r.slug}>
            <Link href={`/recipes/${r.slug}`} onClick={onPick} className="flex min-h-12 items-center justify-between gap-4 rounded-2xl px-3 py-2 transition-colors hover:bg-white/[0.05]">
              <span className="truncate font-bold">{say(r.title)}</span>
              <span className="shrink-0 text-sm text-gold">{t("nav.recipes")}</span>
            </Link>
          </li>
        ))}
      </ul>
      {found.length > 6 && (
        <Link href={`/products?q=${encodeURIComponent(query)}`} onClick={onPick} className="block rounded-2xl p-3 text-center text-sm font-semibold text-gold hover:text-gold-soft">{t("common.viewAll")}</Link>
      )}
    </div>
  );
}
