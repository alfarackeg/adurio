import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import type { SiteSettings } from "@/config/site";
import { Link } from "@/i18n/navigation";
import type { NavLine } from "./NavData";
import { FacebookIcon, InstagramIcon, MailIcon, PhoneIcon, TikTokIcon, WhatsAppIcon } from "@/components/ui/icons";
import { NewsletterForm } from "./NewsletterForm";


type Props = { settings: SiteSettings; locale: string; logo: ReactNode; whatsappHref: string; telHref: string; lines: NavLine[]; pages: string[] };

export async function Footer({ settings, locale, logo, whatsappHref, telHref, lines, pages }: Props) {
  const t = await getTranslations();
  const year = new Date().getFullYear();
  const { contact, social } = settings;
  const loc = (v: { ar: string; en: string }) => (locale === "ar" ? v.ar : v.en);
  const socials = [
    { href: social.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: social.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: social.tiktok, label: "TikTok", Icon: TikTokIcon },
  ].filter((s) => s.href);

  return (
    <footer className="mt-24 bg-primary-ink text-on-primary">
      <div className="container-page grid grid-cols-1 gap-10 py-14 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className={locale === "ar" ? "[&_img]:h-11" : "[&_img]:h-16"}>{logo}</div>
          <p className="mt-4 max-w-sm leading-relaxed text-on-primary/80">{loc(settings.homeText.aboutBlurb) || t("footer.about")}</p>
          {socials.length > 0 && (
            <div className="mt-6">
              <p className="mb-3 text-sm font-semibold">{t("footer.followUs")}</p>
              <ul className="flex gap-2">
                {socials.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noopener" aria-label={label} className="grid size-10 place-items-center rounded-pill bg-on-primary/10 transition-colors hover:bg-on-primary/20">
                      <Icon className="size-5" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <FooterCol title={t("footer.shop")} className="lg:col-span-2">
          {lines.map((l) => (
            <li key={l.slug}><Link href={`/products/${l.slug}`} className="hover:underline">{l.name}</Link></li>
          ))}
          <li><Link href="/recipes" className="hover:underline">{t("nav.recipes")}</Link></li>
          <li><Link href="/wholesale" className="hover:underline">{t("nav.wholesale")}</Link></li>
        </FooterCol>

        <FooterCol title={t("footer.info")} className="lg:col-span-2">
          {pages.includes("about") && <li><Link href="/about" className="hover:underline">{t("nav.about")}</Link></li>}
          <li><Link href="/faq" className="hover:underline">{t("nav.faq")}</Link></li>
          {pages.includes("shipping") && <li><Link href="/shipping" className="hover:underline">{t("footer.shipping")}</Link></li>}
          {pages.includes("returns") && <li><Link href="/returns" className="hover:underline">{t("footer.returns")}</Link></li>}
          {pages.includes("privacy") && <li><Link href="/privacy" className="hover:underline">{t("footer.privacy")}</Link></li>}
          {pages.includes("terms") && <li><Link href="/terms" className="hover:underline">{t("footer.terms")}</Link></li>}
        </FooterCol>

        <div className="lg:col-span-4">
          <FooterCol title={t("footer.contact")}>
            {telHref && (
              <li><a href={telHref} className="inline-flex items-center gap-2 hover:underline"><PhoneIcon className="size-4" /><span dir="ltr">{contact.phone}</span></a></li>
            )}
            {whatsappHref && (
              <li><a href={whatsappHref} target="_blank" rel="noopener" className="inline-flex items-center gap-2 hover:underline"><WhatsAppIcon className="size-4" />{t("common.whatsapp")}</a></li>
            )}
            {contact.email && (
              <li><a href={`mailto:${contact.email}`} className="inline-flex items-center gap-2 hover:underline"><MailIcon className="size-4" /><span dir="ltr">{contact.email}</span></a></li>
            )}
            {loc(contact.address) && <li className="text-on-primary/80">{loc(contact.address)}</li>}
            {loc(contact.hours) && <li className="text-on-primary/80">{loc(contact.hours)}</li>}
            <li><Link href="/contact" className="font-semibold underline-offset-4 hover:underline">{t("nav.contact")}</Link></li>
          </FooterCol>
          <div className="mt-8 rounded-card bg-on-primary/10 p-5">
            <p className="font-bold">{loc(settings.homeText.newsletterTitle) || t("footer.newsletterTitle")}</p>
            <p className="mt-1 text-sm text-on-primary/80">{loc(settings.homeText.newsletterText) || t("footer.newsletterText")}</p>
            <NewsletterForm />
          </div>
        </div>
      </div>
      <div className="border-t border-on-primary/15">
        <p className="container-page py-5 text-center text-sm text-on-primary/70">{t("footer.rights", { year })}</p>
      </div>
    </footer>
  );
}

function FooterCol({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <p className="mb-4 font-bold">{title}</p>
      <ul className="grid gap-2.5 text-on-primary/90">{children}</ul>
    </div>
  );
}
