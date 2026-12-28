"use client";

import Image from "next/image";
import { useState, useSyncExternalStore, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useNavData } from "@/components/layout/NavData";
import { forgetLastOrder, lastOrder, orderList, saveLastOrder, useOrderList, type LastOrder } from "@/lib/order-list";
import { submitOrder } from "@/lib/public-actions";
import { attribution, track } from "@/lib/track";
import { governorates } from "@/data/governorates";
import { CloseIcon, ListIcon, WhatsAppIcon } from "@/components/ui/icons";
import { FormField, Honeypot, fieldCls, useFocusError } from "@/components/forms/fields";

/** The page's title takes most of a phone's screen: bring the order number into view instead. */
const showDone = (el: HTMLElement | null) => el?.scrollIntoView({ block: "center" });

const never = () => () => {};
let known: LastOrder | null | undefined;
const readLast = () => (known === undefined ? (known = lastOrder()) : known);

type Props = { currency: { ar: string; en: string }; note: string; telHref: string };

export function OrderClient({ currency, note, telHref }: Props) {
  const t = useTranslations();
  const locale = useLocale();
  const items = useOrderList();
  const last = useSyncExternalStore(never, readLast, () => null);
  const [forgotten, setForgotten] = useState(false);
  const mine = forgotten ? undefined : last?.details;
  const { lines } = useNavData();
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const form = useFocusError(errors);
  const [formError, setFormError] = useState("");
  const [done, setDone] = useState<{ ref: string; waUrl?: string } | null>(null);
  const cur = locale === "ar" ? currency.ar : currency.en;
  const fmt = (n: number) => `${n.toLocaleString("en-US")} ${cur}`;
  const loc = (v?: { ar: string; en: string }) => (v ? (locale === "ar" ? v.ar : v.en) || v.ar : "");
  const allPriced = items.length > 0 && items.every((i) => i.price != null);
  const total = items.reduce((s, i) => s + (i.price ?? 0) * i.qty, 0);

  if (done) {
    return (
      <div ref={showDone} className="lux-form mx-auto max-w-xl scroll-mt-28 p-10 text-center max-sm:p-6">
        <span className="mx-auto grid size-16 place-items-center rounded-full border border-gold/50 text-3xl text-gold shadow-[0_0_40px_-8px_rgb(var(--gleam)/.7)]">✓</span>
        <h2 className="mt-4 text-3xl font-black">{t("order.thanksTitle")}</h2>
        <p className="mt-3 text-ink-muted">{t("order.thanksText", { ref: done.ref })}</p>
        <p className="mt-4 inline-block rounded-xl border border-gold/30 bg-gold/10 px-4 py-2 font-mono text-lg font-bold text-gold-soft" dir="ltr">{done.ref}</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          {done.waUrl && <a href={done.waUrl} target="_blank" rel="noopener" className="lux-btn"><WhatsAppIcon className="size-5" />{t("order.openWhatsApp")}</a>}
          <Link href="/products" className="lux-btn-ghost">{t("order.continue")}</Link>
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="rounded-lg border border-dashed border-line p-12 text-center">
        <ListIcon className="mx-auto size-12 text-ink-muted" />
        <p className="mt-4 text-lg font-semibold">{t("order.empty")}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {last && !forgotten && <button type="button" className="lux-btn" onClick={() => last.items.forEach((i) => orderList.add(i))}>{t("order.repeat")}</button>}
          <Link href="/products" className={last && !forgotten ? "lux-btn-ghost" : "lux-btn"}>{t("order.emptyCta")}</Link>
          <Link href="/quick-order" className="lux-btn-ghost">{t("quick.title")}</Link>
        </div>
      </div>
    );
  }

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? "").trim();
    const errs: Record<string, string> = {};
    for (const k of ["name", "phone", "governorate"]) if (!get(k)) errs[k] = t("common.required");
    setErrors(errs);
    setFormError("");
    if (Object.keys(errs).length) return;
    const { utm, referrer } = attribution();
    start(async () => {
      const r = await submitOrder({
        locale: locale as "ar" | "en", name: get("name"), phone: get("phone"), governorate: get("governorate"), city: get("city"), address: get("address"),
        customerType: get("customerType") === "CAFE" ? "CAFE" : "HOME", notes: get("notes"), website: get("website") || undefined,
        items: items.map((i) => ({ productId: i.productId, variantId: i.variantId, qty: i.qty })), utm, referrer,
      });
      if (!r.ok) {
        if (r.error === "phone") setErrors({ phone: t("order.invalidPhone") });
        else if (r.error === "invalid" && r.fields?.length) setErrors(Object.fromEntries(r.fields.map((f) => [f, t(f === "phone" ? "order.invalidPhone" : "common.required")])));
        setFormError(r.error === "tooMany" ? t("common.tooMany") : r.error === "server" ? t("common.errorGeneric") : t("order.fixErrors"));
        return;
      }
      track("order_submit");
      known = { items, details: Object.fromEntries(["name", "phone", "governorate", "city", "address", "customerType"].map((k) => [k, get(k)])) };
      saveLastOrder(known);
      orderList.clear();
      setDone({ ref: r.ref!, waUrl: r.waUrl });
      if (r.waUrl) window.open(r.waUrl, "_blank", "noopener");
    });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_26rem]">
      <section>
        <ul className="lux-form divide-y divide-white/[0.06] overflow-hidden">
          {items.map((i) => {
            const key = { productId: i.productId, variantId: i.variantId };
            return (
              <li key={`${i.productId}-${i.variantId ?? ""}`} className="flex items-center gap-3 p-3 max-sm:flex-wrap sm:gap-4 sm:p-4">
                <Link href={`/products/${i.line}/${i.slug}`} className="relative size-18 shrink-0 overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_50%_70%,rgb(235_84_53/.35),var(--c-mix)_75%)]">
                  {i.image ? <Image src={i.image} alt="" fill sizes="64px" className="object-contain p-1" /> : <ListIcon className="absolute inset-0 m-auto size-6 text-ink-muted" />}
                </Link>
                <div className="min-w-0 flex-1 max-sm:basis-[60%]">
                  <Link href={`/products/${i.line}/${i.slug}`} className="block truncate font-bold hover:text-primary">{loc(i.name)}</Link>
                  <p className="text-sm text-ink-muted">{[lines.find((l) => l.slug === i.line)?.name, loc(i.size), i.price != null && fmt(i.price)].filter(Boolean).join(" · ")}</p>
                </div>
                <div className="inline-flex h-10 items-center rounded-pill border border-line max-sm:ms-[5.25rem]" role="group" aria-label={t("common.qty")}>
                  <button type="button" className="size-10 font-bold" onClick={() => orderList.setQty(key, i.qty - 1)} aria-label="−">−</button>
                  <span className="w-8 text-center font-bold" aria-live="polite">{i.qty}</span>
                  <button type="button" className="size-10 font-bold" onClick={() => orderList.setQty(key, Math.min(999, i.qty + 1))} aria-label="+">+</button>
                </div>
                <button type="button" onClick={() => orderList.remove(key)} className="grid size-10 place-items-center rounded-pill text-ink-muted max-sm:ms-auto hover:bg-white/5 hover:text-danger" aria-label={t("order.remove")}>
                  <CloseIcon className="size-4" />
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-5 text-sm font-semibold">
            <Link href="/quick-order" className="text-gold hover:text-gold-soft">{t("quick.addMore")}</Link>
            <button type="button" onClick={() => orderList.clear()} className="text-ink-muted hover:text-danger">{t("order.clear")}</button>
          </div>
          <div className="text-end">
            {allPriced ? (
              <p className="text-lg font-black">{t("order.estimatedTotal")}: <span className="whitespace-nowrap text-gold-soft">{fmt(total)}</span> <span className="block text-sm font-normal text-ink-muted">({t("common.exVat")})</span></p>
            ) : (
              <>
                {total > 0 && <p className="text-lg font-black">{t("order.pricedTotal")}: <span className="whitespace-nowrap text-gold-soft">{fmt(total)}</span> <span className="block text-sm font-normal text-ink-muted">({t("common.exVat")})</span></p>}
                <p className="text-sm text-ink-muted">{t("order.someNoPrice")}</p>
              </>
            )}
            <p className="text-xs text-ink-muted">{t("order.totalNote")}</p>
          </div>
        </div>
        {note && <p className="glass mt-6 rounded-[1.2rem] p-4 text-sm">{note}</p>}
      </section>

      <form key={forgotten ? "blank" : "mine"} ref={form} onSubmit={onSubmit} noValidate className="lux-form h-fit space-y-5 p-6 lg:sticky lg:top-28">
        <div>
          <h2 className="text-xl font-black">{t("order.yourDetails")}</h2>
          {mine && (
            <p className="mt-1 text-sm text-ink-muted">{t("order.remembered")}{" "}
              <button type="button" className="cursor-pointer font-semibold text-gold hover:text-gold-soft" onClick={() => { forgetLastOrder(); known = null; setForgotten(true); }}>{t("order.forget")}</button>
            </p>
          )}
        </div>
        <FormField label={t("order.name")} required error={errors.name}>
          <input name="name" defaultValue={mine?.name} autoComplete="name" required maxLength={100} className={fieldCls(!!errors.name)} />
        </FormField>
        <FormField label={t("order.phone")} required hint={t("order.phoneHint")} error={errors.phone}>
          <input name="phone" defaultValue={mine?.phone} type="tel" inputMode="tel" autoComplete="tel" required dir="ltr" maxLength={20} className={fieldCls(!!errors.phone)} placeholder="01xxxxxxxxx" />
        </FormField>
        <FormField label={t("order.governorate")} required error={errors.governorate}>
          <select name="governorate" required defaultValue={mine?.governorate ?? ""} className={fieldCls(!!errors.governorate)}>
            <option value="" disabled>{t("order.chooseGovernorate")}</option>
            {governorates.map((g) => <option key={g.value} value={g.value}>{locale === "ar" ? g.ar : g.en}</option>)}
          </select>
        </FormField>
        <FormField label={t("order.city")}>
          <input name="city" defaultValue={mine?.city} autoComplete="address-level2" maxLength={100} className={fieldCls()} />
        </FormField>
        <FormField label={t("order.address")}>
          <textarea name="address" defaultValue={mine?.address} autoComplete="street-address" rows={2} maxLength={500} className={fieldCls()} />
        </FormField>
        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">{t("order.customerType")}</legend>
          <div className="grid grid-cols-2 gap-2">
            {(["HOME", "CAFE"] as const).map((v) => (
              <label key={v} className="cursor-pointer">
                <input type="radio" name="customerType" value={v} defaultChecked={v === (mine?.customerType === "CAFE" ? "CAFE" : "HOME")} className="peer sr-only" />
                <span className="flex h-11 items-center justify-center rounded-xl border border-white/10 bg-black/20 px-2 text-center text-sm font-semibold text-ink-muted transition peer-checked:border-gold peer-checked:bg-gold/15 peer-checked:text-gold-soft peer-focus-visible:ring-2 peer-focus-visible:ring-gold">
                  {t(v === "HOME" ? "order.typeHome" : "order.typeCafe")}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <FormField label={t("order.notes")}>
          <textarea name="notes" rows={2} maxLength={1000} className={fieldCls()} />
        </FormField>
        <Honeypot />
        {formError && <p className="rounded-md bg-danger/10 p-3 text-sm font-semibold text-danger" role="alert">{formError}</p>}
        <button type="submit" disabled={pending} className="lux-btn w-full justify-center !bg-[linear-gradient(135deg,#1FA855,#178F45_50%,#0F6F34)] !shadow-[0_18px_40px_-14px_rgb(31_175_85/.7)] disabled:opacity-60">
          <WhatsAppIcon className="size-5" />{pending ? t("common.sending") : t("order.submit")}
        </button>
        {telHref && <a href={telHref} className="lux-btn-ghost w-full justify-center">{t("common.callToOrder")}</a>}
      </form>
    </div>
  );
}
