import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getSiteSettings } from "@/lib/settings";
import { loc } from "@/config/site";
import { telLink, whatsappLink } from "@/lib/whatsapp";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PageHero } from "@/components/luxe/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { MailIcon, PhoneIcon, WhatsAppIcon } from "@/components/ui/icons";
import { ContactForm } from "./ContactForm";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contact" });
  return { title: t("title"), description: t("subtitle"), alternates: { canonical: `/${locale}/contact`, languages: { "ar-EG": "/ar/contact", en: "/en/contact", "x-default": "/ar/contact" } } };
}

/** Accepts either a Google Maps embed URL or the full <iframe> HTML copied from Google Maps; returns a safe src. */
function mapSrc(raw: string) {
  const m = raw.match(/src="([^"]+)"/);
  const src = (m ? m[1] : raw).trim().replace(/&amp;/g, "&");
  return /^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed/.test(src) ? src : "";
}

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, settings] = await Promise.all([getTranslations(), getSiteSettings()]);
  const c = settings.contact;
  const wa = whatsappLink(c.whatsapp, loc(settings.whatsapp.general, locale));
  const tel = telLink(c.phone);
  const map = mapSrc(c.mapEmbedUrl);
  const rows = [
    tel && { Icon: PhoneIcon, label: t("contact.phone"), value: <a href={tel} dir="ltr" className="hover:text-gold-soft">{c.phone}</a> },
    wa && { Icon: WhatsAppIcon, label: t("contact.whatsapp"), value: <a href={wa} target="_blank" rel="noopener" className="hover:text-gold-soft" dir="ltr">+{c.whatsapp}</a> },
    c.email && { Icon: MailIcon, label: t("contact.email2"), value: <a href={`mailto:${c.email}`} dir="ltr" className="hover:text-gold-soft">{c.email}</a> },
  ].filter(Boolean) as { Icon: typeof PhoneIcon; label: string; value: React.ReactNode }[];
  return (
    <>
      <PageHero crumbs={<Breadcrumbs items={[{ label: t("common.home"), href: "/" }, { label: t("contact.title") }]} />}
        eyebrow={t("eyebrow.contact")} title={t("contact.title")} subtitle={t("contact.subtitle")} ghost="Adurio" />
      <div className="container-page py-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
          <div className="space-y-4">
            {rows.map(({ Icon, label, value }, k) => (
              <Reveal key={label} delay={k * 0.08} className="glass group flex items-center gap-5 rounded-[1.4rem] p-5 transition hover:border-gold/40">
                <span className="grid size-13 shrink-0 place-items-center rounded-full border border-gold/40 text-gold transition group-hover:bg-gold/10 group-hover:shadow-[0_0_30px_-6px_rgb(var(--gleam)/.6)]"><Icon className="size-6" /></span>
                <div><p className="eyebrow">{label}</p><p className="mt-1 font-display text-2xl font-bold">{value}</p></div>
              </Reveal>
            ))}
            {loc(c.address, locale) && <Reveal delay={0.24} className="glass rounded-[1.4rem] p-5"><p className="eyebrow">{t("contact.address")}</p><p className="mt-2 text-lg font-semibold whitespace-pre-line">{loc(c.address, locale)}</p></Reveal>}
            {loc(c.hours, locale) && <Reveal delay={0.3} className="glass rounded-[1.4rem] p-5"><p className="eyebrow">{t("contact.hours")}</p><p className="mt-2 text-lg font-semibold whitespace-pre-line">{loc(c.hours, locale)}</p></Reveal>}
          </div>
          <Reveal delay={0.1}><ContactForm /></Reveal>
        </div>
        {map && (
          <Reveal className="mt-12 overflow-hidden rounded-[1.6rem] border border-gold/20">
            <iframe src={map} title={t("contact.map")} className="h-96 w-full [filter:invert(.9)_hue-rotate(180deg)_saturate(.6)]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
          </Reveal>
        )}
      </div>
    </>
  );
}
