"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { VariantDTO } from "@/lib/catalog";
import { whatsappLink } from "@/lib/whatsapp";
import { buttonClass } from "@/components/ui/Button";
import { PhoneIcon, WhatsAppIcon } from "@/components/ui/icons";
import { AddToOrderButton } from "./AddToOrderButton";

type Props = {
  product: { id: string; slug: string; line: string; lineName: string; name: { ar: string; en: string }; image?: string };
  variants: VariantDTO[];
  currency: { ar: string; en: string };
  waNumber: string;
  waTemplate: string;
  telHref: string;
  url: string;
  amazonUrl: string | null;
};

export function BuyBox({ product, variants, currency, waNumber, waTemplate, telHref, url, amazonUrl }: Props) {
  const t = useTranslations();
  const locale = useLocale();
  const [vid, setVid] = useState(variants[0]?.id);
  const [qty, setQty] = useState(1);
  const v = variants.find((x) => x.id === vid);
  const label = (x?: VariantDTO) => (x ? (locale === "ar" ? x.label.ar : x.label.en) || x.label.ar : "");
  const named = variants.filter((x) => x.label.ar || x.label.en);
  const name = locale === "ar" ? product.name.ar : product.name.en;
  const cur = locale === "ar" ? currency.ar : currency.en;
  const fmt = (n: number) => `${n.toLocaleString("en-US")} ${cur}`;
  const msg = waTemplate.replace("{product}", `${name} - ${product.lineName}`).replace("{size}", label(v) ? `(${label(v)})` : "").replace("{qty}", String(qty)).replace("{url}", url).replace(/ {2,}/g, " ");
  const wa = whatsappLink(waNumber, msg);

  return (
    <div className="space-y-5">
      <p className={v?.price != null ? "font-display text-4xl font-bold text-gold-soft" : "font-display text-3xl italic text-gold"}>{v?.price != null ? fmt(v.price) : t("common.askForPrice")}</p>

      {named.length > 1 && (
        <fieldset>
          <legend className="eyebrow mb-3">{t("common.size")}</legend>
          <div className="flex flex-wrap gap-2">
            {variants.map((x) => (
              <label key={x.id} className="cursor-pointer">
                <input type="radio" name="variant" value={x.id} checked={vid === x.id} onChange={() => setVid(x.id)} className="peer sr-only" />
                <span className="inline-flex h-11 items-center rounded-pill border border-white/12 bg-white/[0.03] px-5 text-sm font-semibold text-ink-muted transition hover:border-gold/60 peer-checked:border-gold peer-checked:bg-gold/15 peer-checked:text-gold-soft peer-checked:shadow-[0_0_24px_-6px_rgb(212_163_90/.6)] peer-focus-visible:ring-2 peer-focus-visible:ring-gold">
                  {label(x) || "—"}{x.price != null && <span className="ms-2 text-ink-muted">{fmt(x.price)}</span>}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {named.length === 1 && <p className="text-sm"><span className="font-semibold">{t("common.size")}:</span> {label(named[0])}</p>}

      <div className="flex flex-wrap items-center gap-3">
        <div className="glass inline-flex h-12 items-center rounded-pill" role="group" aria-label={t("common.qty")}>
          <button type="button" className="size-12 text-lg font-bold text-gold transition hover:text-gold-soft" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="−">−</button>
          <input type="number" min={1} max={999} value={qty} onChange={(e) => setQty(Math.min(999, Math.max(1, Number(e.target.value) || 1)))} aria-label={t("common.qty")}
            className="w-12 bg-transparent text-center font-bold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" />
          <button type="button" className="size-12 text-lg font-bold text-gold transition hover:text-gold-soft" onClick={() => setQty((q) => Math.min(999, q + 1))} aria-label="+">+</button>
        </div>
        <AddToOrderButton lux className="flex-1"
          item={{ productId: product.id, variantId: v?.id, slug: product.slug, line: product.line, name: product.name, size: v && (v.label.ar || v.label.en) ? v.label : undefined, price: v?.price ?? null, image: product.image, qty }} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {wa && <a href={wa} target="_blank" rel="noopener" className="lux-btn w-full justify-center px-4 whitespace-nowrap !bg-[linear-gradient(135deg,#2BD46C,#1FAF55_50%,#168A43)] !shadow-[0_18px_40px_-14px_rgb(31_175_85/.7)]"><WhatsAppIcon className="size-5" />{t("product.orderWhatsApp")}</a>}
        {telHref && <a href={telHref} className="lux-btn-ghost w-full justify-center"><PhoneIcon className="size-5" />{t("product.callToOrder")}</a>}
      </div>
      {amazonUrl && (
        <a href={amazonUrl} target="_blank" rel="noopener nofollow" className={buttonClass("ghost", "md", "w-full border border-line")}>{t("common.buyOnAmazon")}</a>
      )}
    </div>
  );
}
