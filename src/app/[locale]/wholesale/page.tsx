import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getCategories, getProducts } from "@/lib/catalog";
import { L } from "@/lib/format";
import { pieceMl } from "@/lib/price-overlay";
import { getSiteSettings } from "@/lib/settings";
import { loc } from "@/config/site";
import { telLink, whatsappLink } from "@/lib/whatsapp";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PageHero } from "@/components/luxe/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { CupIcon, PhoneIcon, StoreIcon, TruckIcon, WhatsAppIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import { CostCalculator } from "./CostCalculator";
import { WholesaleForm } from "./WholesaleForm";

export async function generateMetadata({ params }: PageProps<"/[locale]/wholesale">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "wholesale" });
  return { title: t("title"), description: t("subtitle"), alternates: { canonical: `/${locale}/wholesale`, languages: { "ar-EG": "/ar/wholesale", en: "/en/wholesale", "x-default": "/ar/wholesale" } } };
}

export default async function WholesalePage({ params }: PageProps<"/[locale]/wholesale">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, settings, products, categories] = await Promise.all([getTranslations(), getSiteSettings(), getProducts(), getCategories()]);
  // One starting point per line that is sold by volume: its current price and size.
  const presets = categories.flatMap((c) => {
    const p = products.find((x) => x.line === c.slug && x.variants[0]?.price != null && pieceMl(x.line, x.slug));
    return p ? [{ name: L(c.name, locale), price: p.variants[0].price!, ml: pieceMl(p.line, p.slug)! }] : [];
  });
  const wa = whatsappLink(settings.contact.whatsapp, loc(settings.whatsapp.wholesaleIntro, locale));
  const tel = telLink(settings.contact.phone);
  const points = [{ Icon: StoreIcon, k: "why1" }, { Icon: CupIcon, k: "why2" }, { Icon: TruckIcon, k: "why3" }];
  return (
    <>
      <PageHero crumbs={<Breadcrumbs items={[{ label: t("common.home"), href: "/" }, { label: t("wholesale.title") }]} />}
        eyebrow={t("eyebrow.wholesale")} title={t("wholesale.title")} subtitle={t("wholesale.subtitle")} ghost="Adurio®">
        <div className="flex flex-wrap gap-3">
          {wa && <a href={wa} target="_blank" rel="noopener" className="lux-btn"><WhatsAppIcon className="size-5" />{t("common.whatsapp")}</a>}
          {tel && <a href={tel} className="lux-btn-ghost"><PhoneIcon className="size-5" />{t("common.call")}</a>}
          <Link href="/quick-order" className="lux-btn-ghost">{t("quick.title")}</Link>
        </div>
      </PageHero>
      <div className="container-page py-14">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr]">
          <ul className="grid content-start gap-px self-start overflow-hidden rounded-[1.6rem] bg-gold/15">
            {points.map(({ Icon, k }, i) => (
              <li key={k} className="bg-background">
                <Reveal delay={i * 0.1} className="group flex items-center gap-5 p-6 transition hover:bg-white/[0.02]">
                  <span className="font-display text-4xl font-bold text-gold/40 transition group-hover:text-gold">0{i + 1}</span>
                  <span className="grid size-12 shrink-0 place-items-center rounded-full border border-gold/40 text-gold"><Icon className="size-6" /></span>
                  <span className="text-lg font-bold">{t(`wholesale.${k}`)}</span>
                </Reveal>
              </li>
            ))}
          </ul>
          <Reveal delay={0.1}><WholesaleForm /></Reveal>
        </div>
        <section id="calculator" className="mt-24 scroll-mt-[calc(var(--header-h)+1.5rem)]">
          <h2 className="text-4xl text-balance sm:text-5xl">{t("calculator.title")}</h2>
          <p className="mt-3 mb-8 max-w-2xl text-lg text-ink-muted">{t("calculator.subtitle")}</p>
          <CostCalculator currency={settings.orders.currency} presets={presets} />
        </section>
      </div>
    </>
  );
}
