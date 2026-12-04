import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getSiteSettings } from "@/lib/settings";
import { loc } from "@/config/site";
import { telLink } from "@/lib/whatsapp";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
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
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: t("common.home"), href: "/" }, { label: t("order.title") }]} />
      <h1 className="mt-4 text-4xl font-black">{t("order.title")}</h1>
      <p className="mt-2 max-w-2xl text-ink-muted">{t("order.subtitle")}</p>
      <div className="mt-8">
        <OrderClient currency={settings.orders.currency} note={loc(settings.orders.note, locale)} telHref={telLink(settings.contact.phone)} />
      </div>
    </div>
  );
}
