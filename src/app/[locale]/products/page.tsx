import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getCategories, getProducts, getTasteGroups } from "@/lib/catalog";
import { ProductBrowser } from "@/components/product/ProductBrowser";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.slice(0, 100) || undefined;

export async function generateMetadata({ params, searchParams }: PageProps<"/[locale]/products">): Promise<Metadata> {
  const { locale } = await params;
  const sp = await searchParams;
  const t = await getTranslations({ locale, namespace: "products" });
  const filtered = Object.keys(sp).length > 0;
  return {
    title: t("title"),
    description: t("subtitle"),
    alternates: { canonical: `/${locale}/products`, languages: { "ar-EG": "/ar/products", en: "/en/products", "x-default": "/ar/products" } },
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

export default async function ProductsPage({ params, searchParams }: PageProps<"/[locale]/products">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sp = await searchParams;
  const [t, products, categories, tastes] = await Promise.all([getTranslations(), getProducts(), getCategories(), getTasteGroups()]);
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: t("common.home"), href: "/" }, { label: t("products.title") }]} />
      <h1 className="mt-4 text-4xl font-black">{t("products.title")}</h1>
      <p className="mt-2 text-ink-muted">{t("products.subtitle")}</p>
      <div className="mt-8">
        <ProductBrowser products={products} categories={categories} tastes={tastes} basePath="/products"
          query={{ line: one(sp.line), taste: one(sp.taste), q: one(sp.q), sort: one(sp.sort) }} />
      </div>
    </div>
  );
}
