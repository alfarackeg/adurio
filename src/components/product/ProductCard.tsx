import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { ProductCardDTO } from "@/lib/catalog";
import { getSiteSettings } from "@/lib/settings";
import { formatPrice, fromPrice, L } from "@/lib/format";
import { ProductVisual } from "./ProductVisual";
import { AddToOrderButton } from "./AddToOrderButton";

export async function ProductCard({ p, priority }: { p: ProductCardDTO; priority?: boolean }) {
  const [locale, t, settings] = await Promise.all([getLocale(), getTranslations("common"), getSiteSettings()]);
  const price = fromPrice(p.variants);
  const name = L(p.name, locale);
  const v = p.variants.length === 1 ? p.variants[0] : undefined;
  return (
    <article className="group relative flex flex-col rounded-card border border-line bg-surface p-3 transition-shadow hover:shadow-card sm:p-4" data-product-id={p.id}>
      <Link href={`/products/${p.line}/${p.slug}`} className="block">
        <div
          className="relative aspect-square overflow-hidden rounded-md transition-transform duration-300"
          style={{ background: `radial-gradient(circle at 50% 60%, color-mix(in oklab, ${p.color} 22%, white) 0%, color-mix(in oklab, ${p.color} 8%, white) 70%)` }}
        >
          <div className="absolute inset-3 transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-2">
            <ProductVisual image={p.image} line={p.line} color={p.color} name={name} priority={priority} />
          </div>
          {p.sugarFree && <span className="absolute start-2 top-2 rounded-pill bg-surface/90 px-2 py-0.5 text-xs font-semibold">{t("sugarFree")}</span>}
        </div>
        <p className="mt-3 text-xs font-semibold text-ink-muted">{L(p.lineName, locale)}</p>
        <h3 className="mt-0.5 line-clamp-2 font-bold leading-snug">{name}</h3>
      </Link>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
        <span className="text-sm font-bold text-primary">{price != null ? formatPrice(price, locale, settings.orders.currency) : t("askForPrice")}</span>
        <AddToOrderButton
          variant="outline"
          className="h-9 px-3 text-xs"
          item={{ productId: p.id, variantId: v?.id, slug: p.slug, line: p.line, name: p.name, size: v && (v.label.ar || v.label.en) ? v.label : undefined, price: v?.price ?? null, image: p.image?.url }}
        />
      </div>
    </article>
  );
}

export function ProductGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">{children}</div>;
}
