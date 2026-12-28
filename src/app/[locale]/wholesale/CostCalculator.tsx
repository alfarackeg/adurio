"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FormField, fieldCls } from "@/components/forms/fields";
import { chipClass } from "@/components/ui/UrlQuery";
import { SYRUP_ALONE } from "../../../../prisma/syrup-dose";

const KEYS = ["bottlePrice", "bottleSize", "perCup", "sellPrice"] as const;
type Key = (typeof KEYS)[number];

/** Reads a number typed with either digits, with a decimal point or comma. */
const num = (s: string) => {
  const n = Number(s.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660)).replace(/[٫,]/g, ".").replace(/[^\d.]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

/** What one cup costs a café. It starts from our own price and size, and every number can be changed. */
export function CostCalculator({ currency, presets }: { currency: { ar: string; en: string }; presets: { name: string; price: number; ml: number }[] }) {
  const t = useTranslations("calculator");
  const tc = useTranslations("common");
  const locale = useLocale();
  const [v, setV] = useState<Record<Key, string>>({ bottlePrice: String(presets[0]?.price ?? ""), bottleSize: String(presets[0]?.ml ?? ""), perCup: String(SYRUP_ALONE), sellPrice: "" });
  const cur = locale === "ar" ? currency.ar : currency.en;
  const money = (n: number) => `${n.toLocaleString("en-US", { maximumFractionDigits: 2 })} ${cur}`;
  const price = num(v.bottlePrice), size = num(v.bottleSize), per = num(v.perCup), sell = num(v.sellPrice);
  const cups = size && per ? Math.floor(size / per) : 0;
  const cost = price && size && per ? (price / size) * per : 0;
  const rows: [string, string][] = [
    [t("cups"), cups ? cups.toLocaleString("en-US") : "—"],
    [t("costPerCup"), cost ? money(cost) : "—"],
    [t("left"), cost && sell ? money(sell - cost) : "—"],
    [t("share"), cost && sell ? `${((cost / sell) * 100).toFixed(1)}%` : "—"],
  ];
  return (
    <div className="lux-form grid overflow-hidden lg:grid-cols-[1.15fr_1fr]">
      <div className="grid content-start gap-5 p-6 sm:grid-cols-2 sm:p-8">
        {presets.length > 0 && (
          <div className="flex flex-wrap gap-2 sm:col-span-2" role="group" aria-label={t("startFrom")}>
            {presets.map((p) => {
              const on = v.bottlePrice === String(p.price) && v.bottleSize === String(p.ml);
              return <button key={p.name} type="button" aria-pressed={on} className={chipClass(on)} onClick={() => setV({ ...v, bottlePrice: String(p.price), bottleSize: String(p.ml) })}>{p.name}</button>;
            })}
          </div>
        )}
        {KEYS.map((k) => (
          <FormField key={k} label={t(k, { currency: cur })} hint={k === "perCup" ? t("perCupHint") : k === "bottlePrice" ? tc("exVat") : undefined}>
            <input value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} inputMode="decimal" dir="ltr" maxLength={9} autoComplete="off" className={`${fieldCls()} text-start text-lg font-bold rtl:text-right`} />
          </FormField>
        ))}
      </div>
      <div className="border-t border-gold/20 bg-black/25 p-6 sm:p-8 lg:border-s lg:border-t-0">
        <dl className="divide-y divide-white/[0.07]" aria-live="polite">
          {rows.map(([label, value], k) => (
            <div key={label} className="flex items-baseline justify-between gap-4 py-3.5 first:pt-0">
              <dt className="text-ink-muted">{label}</dt>
              <dd className={`shrink-0 font-display font-bold ${k === 1 ? "text-3xl text-gold-soft" : "text-2xl"}`}>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-sm text-ink-muted">{t("note")}</p>
      </div>
    </div>
  );
}
