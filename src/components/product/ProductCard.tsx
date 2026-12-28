import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { ProductCardDTO } from "@/lib/catalog";
import { getSiteSettings } from "@/lib/settings";
import { formatPrice, fromPrice, L } from "@/lib/format";
import { ProductVisual } from "./ProductVisual";
import { AddToOrderButton } from "./AddToOrderButton";

export async function ProductCard({ p, priority }: { p: ProductCardDTO; priority?: boolean }) {
  const [locale, t, tHome, settings] = await Promise.all([getLocale(), getTranslations("common"), getTranslations("home"), getSiteSettings()]);
  const price = fromPrice(p.variants);
  const name = L(p.name, locale);
  const v = p.variants[0];
  const soon = !p.image;
  return (
    <article
      className="skip-far group relative flex flex-col overflow-hidden rounded-[1.6rem] bg-[linear-gradient(180deg,var(--c-card-top),var(--c-card))] p-3 shadow-[0_0_0_1px_rgb(var(--gleam)/.14)_inset] transition-[box-shadow,transform] duration-500 hover:-translate-y-1.5 sm:p-4"
      style={{ ["--c" as string]: p.color }}
      data-product-id={p.id}
    >
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[1.6rem] opacity-0 shadow-[0_0_0_1px_rgb(var(--gleam)/.5)_inset,0_30px_60px_-30px_var(--c)] transition-opacity duration-500 group-hover:opacity-100" />
      <Link href={`/products/${p.line}/${p.slug}`} className="relative block">
        <div
          className="relative aspect-[4/5] overflow-hidden rounded-[1.2rem]"
          style={{ background: `radial-gradient(80% 55% at 50% 100%, color-mix(in oklab, ${p.color} var(--pool-60), transparent) 0%, color-mix(in oklab, ${p.color} 14%, transparent) 55%, transparent 80%), var(--c-tile)` }}
        >
          <span aria-hidden className="absolute bottom-[6%] left-1/2 h-4 w-1/2 -translate-x-1/2 " style={{ background: `radial-gradient(closest-side, color-mix(in oklab, ${p.color} var(--pool-80), white), transparent)`, opacity: 0.5 }} />
          <div className="absolute inset-x-4 top-5 bottom-4 transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-2 group-hover:scale-[1.06]">
            <ProductVisual image={p.image} line={p.line} color={p.color} name={name} priority={priority} />
          </div>
          {soon && (
            <span className="absolute inset-x-0 bottom-3 text-center">
              <span className="inline-block rounded-pill border border-gold/40 bg-black/50 px-3 py-1 text-[0.65rem] font-semibold tracking-[0.2em] text-gold-soft uppercase rtl:text-xs rtl:tracking-normal">{tHome("comingSoon")}</span>
            </span>
          )}
          {p.sugarFree && <span className="absolute start-2 top-2 rounded-pill border border-white/15 bg-black/40 px-2 py-0.5 text-xs font-semibold">{t("sugarFree")}</span>}
        </div>
        <p className="mt-4 text-[0.65rem] font-semibold tracking-[0.22em] text-gold uppercase rtl:text-xs rtl:tracking-normal">{L(p.lineName, locale)}</p>
        <h3 className="mt-1 line-clamp-2 font-display text-2xl leading-tight font-bold">{name}</h3>
      </Link>
      <div className="relative mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
        {price != null ? (
          <span className="leading-tight">
            <span className="block font-bold text-gold-soft">{formatPrice(price, locale, settings.orders.currency)}</span>
            <span className="text-xs text-ink-muted">{t("exVat")}</span>
          </span>
        ) : <span className="text-sm font-medium text-ink-muted">{t("askForPrice")}</span>}
        <AddToOrderButton
          variant="outline"
          className="h-9 border border-gold/40 px-3 text-xs text-ink hover:border-primary hover:bg-primary hover:text-on-primary max-sm:w-full max-sm:px-1"
          item={{ productId: p.id, variantId: v?.id, slug: p.slug, line: p.line, name: p.name, size: v && (v.label.ar || v.label.en) ? v.label : undefined, price: v?.price ?? null, image: p.image?.url }}
        />
      </div>
    </article>
  );
}

export { ProductGrid } from "./ProductGrid";
