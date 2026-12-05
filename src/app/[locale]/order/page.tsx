import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getSiteSettings } from "@/lib/settings";
import { loc } from "@/config/site";
import { telLink } from "@/lib/whatsapp";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PageHero } from "@/components/luxe/PageHero";
import { OrderClient } from "./OrderClient";

export async function generateMetadata({ params }: PageProps<"/[locale]/order">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "order" });
  return { title: t("title"), robots: { index: false, follow: true } };
}

export default async function OrderPage({ params }: PageProps<"/[locale]/order">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, settings] = await Promise.all([getTranslations(), getSiteSettings()]);
  return (
    <>
      <PageHero crumbs={<Breadcrumbs items={[{ label: t("common.home"), href: "/" }, { label: t("order.title") }]} />}
        eyebrow={t("eyebrow.order")} title={t("order.title")} subtitle={t("order.subtitle")} />
      <div className="container-page py-14">
        <OrderClient currency={settings.orders.currency} note={loc(settings.orders.note, locale)} telHref={telLink(settings.contact.phone)} />
      </div>
    </>
  );
}
