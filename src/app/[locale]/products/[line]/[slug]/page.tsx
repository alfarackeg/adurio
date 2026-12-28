import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getCategories, getProduct, getProducts, getRecipes, getTasteGroups } from "@/lib/catalog";
import { getSiteSettings } from "@/lib/settings";
import { loc, siteUrl } from "@/config/site";
import { L } from "@/lib/format";
import { goesWellWith, sameFlavor } from "@/lib/pairings";
import { onList } from "@/lib/price-overlay";
import { PIECES_PER_CARTON } from "../../../../../../prisma/price-list";
import { telLink } from "@/lib/whatsapp";
import { renderMarkdown } from "@/lib/markdown";
import { Link } from "@/i18n/navigation";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ProductGallery } from "@/components/product/ProductGallery";
import { GoesWith } from "@/components/product/GoesWith";
import { BuyBox } from "@/components/product/BuyBox";
import { ProductCard, ProductGrid } from "@/components/product/ProductCard";
import { RecipeCard } from "@/components/recipe/RecipeCard";
import { JsonLd, breadcrumbLd } from "@/components/seo/JsonLd";
import { fruitsFor } from "@/components/luxe/Fruit";
import { Reveal } from "@/components/ui/Reveal";

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ line: p.line, slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/products/[line]/[slug]">): Promise<Metadata> {
  const { locale, line, slug } = await params;
  const p = await getProduct(line, slug);
  if (!p) return {};
  const path = `/products/${line}/${slug}`;
  const desc = L(p.seoDesc, locale) || L(p.description, locale).replace(/[#*_>\[\]()]/g, "").slice(0, 160) || `${L(p.name, locale)} — ${L(p.lineName, locale)}`;
  return {
    title: L(p.seoTitle, locale) || `${L(p.name, locale)} | ${L(p.lineName, locale)}`,
    description: desc,
    alternates: { canonical: `/${locale}${path}`, languages: { "ar-EG": `/ar${path}`, en: `/en${path}`, "x-default": `/ar${path}` } },
  };
}

export default async function ProductPage({ params }: PageProps<"/[locale]/products/[line]/[slug]">) {
  const { locale, line, slug } = await params;
  setRequestLocale(locale);
  const [p, t, settings, all, tastes, categories, everyRecipe] = await Promise.all([getProduct(line, slug), getTranslations(), getSiteSettings(), getProducts(), getTasteGroups(), getCategories(), getRecipes()]);
  if (!p) notFound();
  const name = L(p.name, locale);
  const base = siteUrl();
  const url = `${base}/${locale}/products/${line}/${slug}`;
  // Same line: photographed products first, then the ones closest in taste, then the ones listed right after this product.
  const inLine = all.filter((x) => x.line === line);
  const here = inLine.findIndex((x) => x.id === p.id);
  const near = (x: (typeof all)[number]) => x.tastes.filter((g) => p.tastes.includes(g)).length;
  const related = [...inLine.slice(here + 1), ...inLine.slice(0, Math.max(here, 0))]
    .filter((x) => x.id !== p.id && !p.pairsWith.some((y) => y.id === x.id))
    .sort((a, b) => Number(!!b.image) - Number(!!a.image) || near(b) - near(a))
    .slice(0, 4);
  const partners = goesWellWith(p, all);
  // Photographed main products first. A product with only a few recipes also gets those made with its flavor from another line.
  const own = [...p.recipes].sort((a, b) => Number(!!b.products[0]?.image) - Number(!!a.products[0]?.image));
  const borrowed = own.length < 6 ? sameFlavor(p, all, everyRecipe) : [];
  const recipes = [...own, ...borrowed].slice(0, 12);
  const description = L(p.description, locale);
  const bestUsedIn = L(p.bestUsedIn, locale);
  const prices = p.variants.map((v) => v.price).filter((x): x is number => x != null);
  const productTastes = tastes.filter((g) => p.tastes.includes(g.slug));
  const category = categories.find((c) => c.slug === line);

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    url,
    brand: { "@type": "Brand", name: loc(settings.brand.name, locale) },
    category: L(p.lineName, locale),
    ...(p.images.length ? { image: p.images.map((i) => (i.url.startsWith("http") ? i.url : `${base}${i.url}`)) } : {}),
    ...(description ? { description: description.replace(/[#*_>]/g, "").slice(0, 500) } : {}),
    ...(p.variants.some((v) => v.sku) ? { sku: p.variants.find((v) => v.sku)!.sku } : {}),
    // Offers only when a real price exists; no ratings (none are collected).
    ...(prices.length
      ? { offers: prices.length === 1
          ? { "@type": "Offer", price: prices[0], priceCurrency: "EGP", availability: "https://schema.org/InStock", url }
          : { "@type": "AggregateOffer", lowPrice: Math.min(...prices), highPrice: Math.max(...prices), offerCount: prices.length, priceCurrency: "EGP" } }
      : {}),
  };

  return (
    <div data-track-product={p.id}>
      <section className="relative isolate -mt-[var(--header-h)] overflow-hidden pt-[var(--header-h)]">
        <div aria-hidden className="absolute inset-0 -z-20" style={{ background: `radial-gradient(55% 70% at 28% 40%, color-mix(in oklab, ${p.color} 34%, transparent), transparent 70%), radial-gradient(40% 50% at 90% 10%, rgb(212 163 90 / .08), transparent 70%)` }} />
        <div className="container-page pt-8 pb-16">
          <Breadcrumbs items={[{ label: t("common.home"), href: "/" }, { label: t("nav.products"), href: "/products" }, { label: L(p.lineName, locale), href: `/products/${line}` }, { label: name }]} />
          <div className="mt-8 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <Reveal y={40}>
              <ProductGallery images={p.images} line={line} color={p.color} name={name} locale={locale} fruits={fruitsFor(p.slug)} />
            </Reveal>
            <div>
              <Reveal>
                <Link href={`/products/${line}`} className="eyebrow inline-flex items-center gap-4 hover:text-gold-soft"><span className="h-px w-10 bg-gold/70" />{L(p.lineName, locale)}</Link>
                <h1 className="mt-4 text-[clamp(3rem,6vw,5.5rem)] leading-[1.02]">{name}</h1>
              </Reveal>
              <Reveal delay={0.1}>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {/* Feras, 2026-12-28: every flavour is alcohol-free. */}
                    <li className="rounded-pill border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-semibold">{t("common.alcoholFree")}</li>
                    {p.sugarFree && <li className="rounded-pill border border-primary/40 bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary">{t("common.sugarFree")}</li>}
                    {productTastes.map((g) => <li key={g.slug}><Link href={`/products?taste=${g.slug}`} className="inline-block rounded-pill border border-gold/30 bg-gold/5 px-3.5 py-1 text-xs font-semibold text-gold-soft transition hover:border-gold hover:bg-gold/15">{L(g.name, locale)}</Link></li>)}
                  </ul>
              </Reveal>
              <div className="hairline mt-8" />
              <Reveal delay={0.15} className="mt-8">
                <BuyBox
                  product={{ id: p.id, slug: p.slug, line, lineName: L(p.lineName, locale), name: p.name, image: p.image?.url }}
                  variants={p.variants}
                  currency={settings.orders.currency}
                  waNumber={settings.contact.whatsapp}
                  waTemplate={loc(settings.whatsapp.product, locale)}
                  telHref={telLink(settings.contact.phone)}
                  url={url}
                  amazonUrl={p.amazonUrl}
                  carton={onList(line, slug) ? PIECES_PER_CARTON : undefined}
                />
              </Reveal>
              {bestUsedIn && (
                <Reveal delay={0.2} className="glass mt-8 rounded-[1.4rem] p-6">
                  <h2 className="eyebrow">{t("product.bestUsedIn")}</h2>
                  <p className="mt-2 font-display text-xl text-ink">{bestUsedIn}</p>
                </Reveal>
              )}
            </div>
          </div>
        </div>
        <div className="hairline absolute inset-x-0 bottom-0" />
      </section>

      <div className="container-page pb-8">
        {partners.length > 0 && (
          <section className="mt-16 lg:mt-20">
            <SubTitle>{t("product.goesWellWith")}</SubTitle>
            <p className="-mt-4 mb-7 max-w-2xl text-ink-muted">{t("product.goesWellWithText", { name })}</p>
            <GoesWith of={p} pairs={partners} />
          </section>
        )}
        {recipes.length > 0 && (
          <section className="mt-24">
            <SubTitle>{t(borrowed.length ? "product.sameFlavorRecipes" : "product.usedInRecipes")}</SubTitle>
            <ul className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 lg:grid-cols-3">
              {recipes.map((r) => <li key={r.id} className="w-[78%] shrink-0 snap-center sm:w-auto"><RecipeCard r={r} /></li>)}
            </ul>
            <p className="mt-8 text-center"><Link href="/recipes" className="inline-flex h-12 items-center rounded-pill border border-gold/50 px-8 font-semibold text-gold-soft transition hover:border-gold hover:bg-gold/10">{t("product.allRecipes")}</Link></p>
          </section>
        )}
        {description && (
          <Reveal className="mt-20 grid gap-6 lg:grid-cols-[18rem_1fr]">
            <h2 className="text-4xl">{t("product.description")}</h2>
            <div className="prose-adurio max-w-3xl text-lg text-ink-muted" dangerouslySetInnerHTML={{ __html: renderMarkdown(description) }} />
          </Reveal>
        )}
        {p.pairsWith.length > 0 && (
          <section className="mt-24">
            <SubTitle>{t("product.pairsWith")}</SubTitle>
            <ProductGrid>{[...p.pairsWith].sort((a, b) => Number(!!b.image) - Number(!!a.image)).slice(0, 4).map((x) => <ProductCard key={x.id} p={x} />)}</ProductGrid>
          </section>
        )}
        {related.length > 0 && (
          <section className="mt-24">
            <SubTitle>{t("product.related")}</SubTitle>
            <ProductGrid>{related.map((x) => <ProductCard key={x.id} p={x} />)}</ProductGrid>
          </section>
        )}
      </div>
      <JsonLd data={productLd} />
      <JsonLd data={breadcrumbLd([
        { name: t("common.home"), url: `${base}/${locale}` },
        { name: t("nav.products"), url: `${base}/${locale}/products` },
        { name: category ? L(category.name, locale) : L(p.lineName, locale), url: `${base}/${locale}/products/${line}` },
        { name, url },
      ])} />
    </div>
  );
}

function SubTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-8 flex items-center gap-6">
      <h2 className="text-4xl text-balance sm:shrink-0 sm:text-5xl">{children}</h2>
      <span className="hairline min-w-8 flex-1" />
    </div>
  );
}
