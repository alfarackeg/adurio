"use client";

import { useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { scaleIngredient } from "@/lib/scale";
import { chipClass } from "@/components/ui/UrlQuery";
import { PrintIcon, WhatsAppIcon } from "@/components/ui/icons";

type Item = { text: string; color?: string; href?: string };
const TIMES = [1, 2, 5, 10, 50];
const never = () => () => {};

/** Ingredients that recalculate for a whole tray of cups, can be sent on WhatsApp and print as a one-page card for the bar. */
export function RecipeIngredients({ title, items, steps, notes, servings, dessert, url, brand, cost, currency }: {
  title: string; items: Item[]; steps: string[]; notes: string; servings: number; dessert: boolean; url: string; brand: string; cost: number | null; currency: string;
}) {
  const t = useTranslations("recipes");
  const [times, setTimes] = useState(1);
  const mounted = useSyncExternalStore(never, () => true, () => false);
  const rows = items.map((i) => ({ ...i, ...scaleIngredient(i.text, times) }));
  const amount = t(dessert ? "plates" : "cups", { count: servings * times });
  const line = (r: (typeof rows)[number]) => (r.whole ? r.text : `${r.text} × ${times}`);
  const message = [`*${title}* (${amount})`, "", ...rows.map((r) => `• ${line(r)}`), "", ...steps.map((s, k) => `${k + 1}. ${s}`), "", url].join("\n");

  return (
    <>
      <fieldset className="mt-5">
        <legend className="mb-3 text-sm font-semibold text-gold-soft">{t(dessert ? "howManyPlates" : "howManyCups")}</legend>
        <div className="flex flex-wrap gap-2">
          {TIMES.map((n) => (
            <button key={n} type="button" aria-pressed={times === n} onClick={() => setTimes(n)} className={`${chipClass(times === n)} min-w-12 justify-center tabular-nums`}>{servings * n}</button>
          ))}
        </div>
      </fieldset>
      <ul className="mt-4 divide-y divide-white/[0.06]" aria-live="polite">
        {rows.map((r, k) => (
          <li key={k} className="flex items-center gap-4 py-3">
            <span aria-hidden className="ing-dot size-2.5 shrink-0 rounded-full" style={{ background: r.color ?? "var(--color-gold)", boxShadow: `0 0 14px 2px ${r.color ?? "rgb(var(--gleam))"}` }} />
            {r.href ? <Link href={r.href} className="font-semibold text-gold-soft transition hover:text-gold">{r.text}</Link> : <span>{r.text}</span>}
            {!r.whole && <span dir="ltr" className="shrink-0 rounded-pill border border-gold/40 px-2 text-sm font-bold text-gold">× {times}</span>}
          </li>
        ))}
      </ul>
      {cost !== null && (
        <p className="mt-3 rounded-2xl border border-gold/25 bg-gold/[0.06] px-4 py-3 text-sm text-ink-muted">
          {t("cost")}{" "}<strong className="text-lg text-gold-soft">{(cost * times).toLocaleString("en-US", { maximumFractionDigits: 2 })} {currency}</strong>{" "}({t("costNote")})
        </p>
      )}
      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-gold">
        <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 hover:text-gold-soft"><WhatsAppIcon className="size-5" />{t("sendWhatsApp")}</a>
        <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 cursor-pointer items-center gap-2 hover:text-gold-soft"><PrintIcon className="size-5" />{t("print")}</button>
      </div>
      {mounted && createPortal(
        <div className="print-card">
          <p className="print-brand">{brand}</p>
          <p className="print-title">{title}</p>
          <p>{amount}</p>
          <p className="print-head">{t("ingredients")}</p>
          <ul>{rows.map((r, k) => <li key={k}>{line(r)}</li>)}</ul>
          <p className="print-head">{t("steps")}</p>
          <ol>{steps.map((s, k) => <li key={k}>{s}</li>)}</ol>
          {notes && <p className="print-notes">{notes}</p>}
          <p className="print-url" dir="ltr">{url}</p>
        </div>, document.body)}
    </>
  );
}
