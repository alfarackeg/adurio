import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getCategories, getProduct, getProducts, getTasteGroups } from "@/lib/catalog";
import { getSiteSettings } from "@/lib/settings";
import { loc, siteUrl } from "@/config/site";
import { L } from "@/lib/format";
import { telLink } from "@/lib/whatsapp";
import { renderMarkdown } from "@/lib/markdown";
import { Link } from "@/i18n/navigation";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ProductGallery } from "@/components/product/ProductGallery";
import { BuyBox } from "@/components/product/BuyBox";
import { ProductCard, ProductGrid } from "@/components/product/ProductCard";
import { RecipeCard } from "@/components/recipe/RecipeCard";
import { JsonLd, breadcrumbLd } from "@/components/seo/JsonLd";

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
    openGraph: { type: "website", images: p.images[0] ? [{ url: p.images[0].url }] : undefined },
  };
}

export default async function ProductPage({ params }: PageProps<"/[locale]/products/[line]/[slug]">) {
  const { locale, line, slug } = await params;
  setRequestLocale(locale);
  const [p, t, settings, all, tastes, categories] = await Promise.all([getProduct(line, slug), getTranslations(), getSiteSettings(), getProducts(), getTasteGroups(), getCategories()]);
  if (!p) notFound();
  const name = L(p.name, locale);
  const base = siteUrl();
  const url = `${base}/${locale}/products/${line}/${slug}`;
  const related = all.filter((x) => x.line === line && x.id !== p.id && !p.pairsWith.some((y) => y.id === x.id)).slice(0, 4);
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
      <section style={{ background: `linear-gradient(180deg, color-mix(in oklab, ${p.color} 14%, white) 0%, transparent 70%)` }}>
        <div className="container-page py-6">
          <Breadcrumbs items={[{ label: t("common.home"), href: "/" }, { label: t("nav.products"), href: "/products" }, { label: L(p.lineName, locale), href: `/products/${line}` }, { label: name }]} />
          <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-14">
            <ProductGallery images={p.images} line={line} color={p.color} name={name} locale={locale} />
            <div>
              <Link href={`/products/${line}`} className="text-sm font-semibold" style={{ color: `color-mix(in oklab, ${p.color} 80%, black)` }}>{L(p.lineName, locale)}</Link>
              <h1 className="mt-1 text-4xl font-black leading-tight sm:text-5xl">{name}</h1>
              {(productTastes.length > 0 || p.sugarFree) && (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {p.sugarFree && <li className="rounded-pill bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">{t("common.sugarFree")}</li>}
                  {productTastes.map((g) => <li key={g.slug}><Link href={`/products?taste=${g.slug}`} className="inline-block rounded-pill bg-muted px-3 py-1 text-xs font-semibold hover:bg-primary-soft">{L(g.name, locale)}</Link></li>)}
                </ul>
              )}
              <div className="mt-6">
                <BuyBox
                  product={{ id: p.id, slug: p.slug, line, name: p.name, image: p.image?.url }}
                  variants={p.variants}
                  currency={settings.orders.currency}
                  waNumber={settings.contact.whatsapp}
                  waTemplate={loc(settings.whatsapp.product, locale)}
                  telHref={telLink(settings.contact.phone)}
                  url={url}
                  amazonUrl={p.amazonUrl}
                />
              </div>
              {bestUsedIn && (
                <div className="mt-8 rounded-card border border-line bg-surface p-5">
                  <h2 className="font-bold">{t("product.bestUsedIn")}</h2>
                  <p className="mt-1 text-ink-muted">{bestUsedIn}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="container-page">
        {description && (
          <section className="mt-12 max-w-3xl">
            <h2 className="text-2xl font-black">{t("product.description")}</h2>
            <div className="prose-adurio mt-3 text-ink-muted" dangerouslySetInnerHTML={{ __html: renderMarkdown(description) }} />
          </section>
        )}
        {p.pairsWith.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-6 text-2xl font-black">{t("product.pairsWith")}</h2>
            <ProductGrid>{p.pairsWith.slice(0, 4).map((x) => <ProductCard key={x.id} p={x} />)}</ProductGrid>
          </section>
        )}
        {p.recipes.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-6 text-2xl font-black">{t("product.usedInRecipes")}</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{p.recipes.slice(0, 3).map((r) => <RecipeCard key={r.id} r={r} />)}</div>
          </section>
        )}
        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-6 text-2xl font-black">{t("product.related")}</h2>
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
