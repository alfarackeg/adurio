import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getCategories, getProducts } from "@/lib/catalog";
import { getSiteSettings } from "@/lib/settings";
import { L } from "@/lib/format";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PageHero } from "@/components/luxe/PageHero";
import { QuickOrder } from "./QuickOrder";

export async function generateMetadata({ params }: PageProps<"/[locale]/quick-order">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "quick" });
  return { title: t("title"), description: t("subtitle"), alternates: { canonical: `/${locale}/quick-order`, languages: { "ar-EG": "/ar/quick-order", en: "/en/quick-order", "x-default": "/ar/quick-order" } } };
}

export default async function QuickOrderPage({ params }: PageProps<"/[locale]/quick-order">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, products, categories, settings] = await Promise.all([getTranslations(), getProducts(), getCategories(), getSiteSettings()]);
  return (
    <>
      <PageHero crumbs={<Breadcrumbs items={[{ label: t("common.home"), href: "/" }, { label: t("quick.title") }]} />}
        eyebrow={t("quick.eyebrow")} title={t("quick.title")} subtitle={t("quick.subtitle")} />
      <div className="container-page py-10">
        <QuickOrder currency={settings.orders.currency} groups={categories.map((c) => ({
          slug: c.slug, name: L(c.name, locale),
          items: products.filter((p) => p.line === c.slug).map((p) => ({ id: p.id, slug: p.slug, line: p.line, name: p.name, lineName: p.lineName, color: p.color, image: p.image?.url, variants: p.variants.map(({ id, label, price }) => ({ id, label, price })) })),
        })).filter((g) => g.items.length)} />
      </div>
    </>
  );
}
