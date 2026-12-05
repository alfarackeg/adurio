import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getCategories, getProducts, getTasteGroups } from "@/lib/catalog";
import { siteUrl } from "@/config/site";
import { L } from "@/lib/format";
import { ProductBrowser } from "@/components/product/ProductBrowser";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { BottleFan, PageHero } from "@/components/luxe/PageHero";
import { fanImages } from "@/lib/fan";
import { JsonLd, breadcrumbLd } from "@/components/seo/JsonLd";
import { renderMarkdown } from "@/lib/markdown";

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.slice(0, 100) || undefined;

export async function generateMetadata({ params, searchParams }: PageProps<"/[locale]/products/[line]">): Promise<Metadata> {
  const { locale, line } = await params;
  const c = (await getCategories()).find((x) => x.slug === line);
  if (!c) return {};
  const filtered = Object.keys(await searchParams).length > 0;
  return {
    title: L(c.seoTitle, locale) || L(c.name, locale),
    description: L(c.seoDesc, locale) || L(c.blurb, locale),
    alternates: { canonical: `/${locale}/products/${line}`, languages: { "ar-EG": `/ar/products/${line}`, en: `/en/products/${line}`, "x-default": `/ar/products/${line}` } },
    openGraph: c.image ? { images: [{ url: c.image }] } : undefined,
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

export default async function LinePage({ params, searchParams }: PageProps<"/[locale]/products/[line]">) {
  const { locale, line } = await params;
  setRequestLocale(locale);
  const sp = await searchParams;
  const [t, categories, all, tastes] = await Promise.all([getTranslations(), getCategories(), getProducts(), getTasteGroups()]);
  const c = categories.find((x) => x.slug === line);
  if (!c) notFound();
  const products = all.filter((p) => p.line === line);
  const intro = L(c.intro, locale);
  const base = siteUrl();
  const fan = fanImages(products, locale);
  return (
    <>
      <PageHero
        crumbs={<Breadcrumbs items={[{ label: t("common.home"), href: "/" }, { label: t("nav.products"), href: "/products" }, { label: L(c.name, locale) }]} />}
        eyebrow={t("products.productsInLine", { count: products.length })} title={L(c.name, locale)} subtitle={L(c.blurb, locale) || undefined}
        ghost={c.name.en || L(c.name, locale)} color={c.color}
        aside={fan.length ? <BottleFan images={fan} color={c.color} /> : undefined}
      />
      <div className="container-page py-12">
        <ProductBrowser products={products} categories={categories} tastes={tastes} basePath={`/products/${line}`} showLines={false}
          query={{ taste: one(sp.taste), q: one(sp.q), sort: one(sp.sort) }} />
        {intro && <div className="prose-adurio mt-14 max-w-3xl text-ink-muted" dangerouslySetInnerHTML={{ __html: renderMarkdown(intro) }} />}
      </div>
      <JsonLd data={breadcrumbLd([
        { name: t("common.home"), url: `${base}/${locale}` },
        { name: t("nav.products"), url: `${base}/${locale}/products` },
        { name: L(c.name, locale), url: `${base}/${locale}/products/${line}` },
      ])} />
    </>
  );
}
