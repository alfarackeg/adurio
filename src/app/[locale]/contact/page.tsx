import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getSiteSettings } from "@/lib/settings";
import { loc } from "@/config/site";
import { telLink, whatsappLink } from "@/lib/whatsapp";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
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
    tel && { Icon: PhoneIcon, label: t("contact.phone"), value: <a href={tel} dir="ltr" className="hover:text-primary">{c.phone}</a> },
    wa && { Icon: WhatsAppIcon, label: t("contact.whatsapp"), value: <a href={wa} target="_blank" rel="noopener" className="hover:text-primary" dir="ltr">+{c.whatsapp}</a> },
    c.email && { Icon: MailIcon, label: t("contact.email2"), value: <a href={`mailto:${c.email}`} dir="ltr" className="hover:text-primary">{c.email}</a> },
  ].filter(Boolean) as { Icon: typeof PhoneIcon; label: string; value: React.ReactNode }[];
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: t("common.home"), href: "/" }, { label: t("contact.title") }]} />
      <h1 className="mt-4 text-4xl font-black">{t("contact.title")}</h1>
      <p className="mt-2 text-ink-muted">{t("contact.subtitle")}</p>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          {rows.map(({ Icon, label, value }) => (
            <div key={label} className="flex items-center gap-4 rounded-card border border-line bg-surface p-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-md bg-primary-soft text-primary"><Icon className="size-6" /></span>
              <div><p className="text-sm text-ink-muted">{label}</p><p className="font-bold">{value}</p></div>
            </div>
          ))}
          {loc(c.address, locale) && <div className="rounded-card border border-line bg-surface p-4"><p className="text-sm text-ink-muted">{t("contact.address")}</p><p className="font-bold whitespace-pre-line">{loc(c.address, locale)}</p></div>}
          {loc(c.hours, locale) && <div className="rounded-card border border-line bg-surface p-4"><p className="text-sm text-ink-muted">{t("contact.hours")}</p><p className="font-bold whitespace-pre-line">{loc(c.hours, locale)}</p></div>}
        </div>
        <ContactForm />
      </div>
      {map && (
        <div className="mt-10 overflow-hidden rounded-lg border border-line">
          <iframe src={map} title={t("contact.map")} className="h-96 w-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
        </div>
      )}
    </div>
  );
}
