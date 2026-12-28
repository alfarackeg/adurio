"use client";

import Image from "next/image";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { formatPrice } from "@/lib/format";
import { orderList, useOrderList, type OrderItem } from "@/lib/order-list";
import { search } from "@/lib/product-filter";
import { track } from "@/lib/track";
import { ArrowIcon, SearchIcon } from "@/components/ui/icons";

type Text = { ar: string; en: string };
type Item = { id: string; slug: string; line: string; name: Text; lineName: Text; color: string; image?: string; variants: { id: string; label: Text; price: number | null }[] };

/** Every product on one compact list with − / + beside it, for cafés that order many flavours at once. It fills the same order list as the shop. */
export function QuickOrder({ currency, groups }: { currency: Text; groups: { slug: string; name: string; items: Item[] }[] }) {
  const t = useTranslations();
  const locale = useLocale();
  const order = useOrderList();
  const [q, setQ] = useState("");
  const say = (v: Text) => (locale === "ar" ? v.ar : v.en) || v.ar;
  const hits = q.trim() ? new Set(search(groups.flatMap((g) => g.items), q).map((p) => p.id)) : null;
  const shown = groups.map((g) => ({ ...g, items: hits ? g.items.filter((p) => hits.has(p.id)) : g.items })).filter((g) => g.items.length);
  const total = order.reduce((n, i) => n + (i.price ?? 0) * i.qty, 0);
  const unpriced = order.some((i) => i.price == null);
  const money = (n: number) => formatPrice(n, locale, currency);
  const pieces = order.reduce((n, i) => n + i.qty, 0);
  return (
    <>
      <label className="relative mx-auto block max-w-xl">
        <span className="sr-only">{t("products.searchLabel")}</span>
        <SearchIcon className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-ink-muted" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("common.searchPlaceholder")} className="h-12 w-full rounded-pill border border-white/10 bg-black/30 ps-12 pe-4 outline-none transition focus:border-gold" />
      </label>
      <p className="mt-4 text-center text-sm text-ink-muted">{t("quick.pricesNote")}</p>
      <div className="mt-10 space-y-12">
        {shown.map((g) => (
          <section key={g.slug}>
            <h2 className="mb-4 flex items-center gap-5 text-3xl sm:text-4xl"><span className="shrink-0">{g.name}</span><span className="hairline flex-1" /></h2>
            <ul className="grid gap-x-8 md:grid-cols-2 xl:grid-cols-3">{g.items.flatMap((p) => (p.variants.length ? p.variants : [undefined]).map((v) => <Row key={`${p.id}-${v?.id}`} p={p} v={v} say={say} money={money} order={order} />))}</ul>
          </section>
        ))}
        {!shown.length && <p className="rounded-[1.6rem] border border-dashed border-gold/25 p-10 text-center text-ink-muted">{t("products.empty")}</p>}
      </div>
      <div className="h-24" aria-hidden />
      {pieces > 0 && (
        <div data-own-bar className="fixed inset-x-0 bottom-0 z-30 border-t border-gold/25 bg-background/[0.97] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="container-page flex items-center justify-between gap-4 !px-1 md:justify-center md:gap-8">
            <div role="status" className="min-w-0 leading-snug">
              <p className="font-bold">{t("quick.chosen", { items: order.length, pieces })}</p>
              {total > 0 && <p className="text-sm text-gold-soft">{money(total)} <span className="text-ink-muted">({unpriced ? t("quick.partTotal") : t("common.exVat")})</span></p>}
            </div>
            <Link href="/order" className="lux-btn h-12 shrink-0 !px-5 whitespace-nowrap">{t("quick.review")}<ArrowIcon className="size-5 rtl:-scale-x-100" /></Link>
          </div>
        </div>
      )}
    </>
  );
}

function Row({ p, v, say, money, order }: { p: Item; v?: Item["variants"][number]; say: (v: Text) => string; money: (n: number) => string; order: OrderItem[] }) {
  const t = useTranslations("common");
  const key = { productId: p.id, variantId: v?.id };
  const qty = order.find((i) => i.productId === p.id && (i.variantId ?? "") === (v?.id ?? ""))?.qty ?? 0;
  const size = v && (v.label.ar || v.label.en) ? v.label : undefined;
  const label = size ? `${say(p.name)} (${say(size)})` : say(p.name);
  const add = () => {
    orderList.add({ ...key, slug: p.slug, line: p.line, name: p.name, size, price: v?.price ?? null, image: p.image, qty: 1 });
    if (!qty) track("add_to_order", { productId: p.id });
  };
  const button = "grid size-11 cursor-pointer place-items-center text-xl font-bold text-gold transition hover:text-gold-soft";
  return (
    <li className="flex items-center gap-3 border-b border-white/[0.07] py-2.5">
      <Link href={`/products/${p.line}/${p.slug}`} className="group flex min-w-0 flex-1 items-center gap-3">
        <span className="relative h-14 w-11 shrink-0 overflow-hidden rounded-xl" style={{ background: `radial-gradient(circle at 50% 80%, color-mix(in oklab, ${p.color} var(--pool-55), transparent), var(--c-tile) 80%)` }}>
          {p.image && <Image src={p.image} alt="" fill sizes="44px" className="object-contain p-1" />}
        </span>
        <span className="min-w-0 leading-snug font-bold transition-colors group-hover:text-gold-soft">{say(p.name)}<span className="block text-sm font-normal text-ink-muted">{[size && say(size), v?.price != null ? money(v.price) : t("askForPrice")].filter(Boolean).join(" · ")}</span></span>
      </Link>
      <div role="group" aria-label={label} className={`flex items-center rounded-pill border transition-colors ${qty ? "border-gold bg-gold/10" : "border-white/12"}`}>
        <button type="button" className={`${button} disabled:cursor-default disabled:opacity-30`} disabled={!qty} onClick={() => orderList.setQty(key, qty - 1)} aria-label={`− ${label}`}>−</button>
        <input inputMode="numeric" value={qty || ""} placeholder="0" aria-label={`${t("qty")}: ${label}`} className="w-9 bg-transparent text-center font-bold outline-none placeholder:text-ink-muted"
          onChange={(e) => {
            const n = Math.min(999, Number(e.target.value.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660)).replace(/\D/g, "")));
            if (!qty && n) add();
            orderList.setQty(key, n);
          }} />
        <button type="button" className={button} onClick={add} disabled={qty >= 999} aria-label={`+ ${label}`}>+</button>
      </div>
    </li>
  );
}
