import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import type { SiteSettings } from "@/config/site";
import { Link } from "@/i18n/navigation";
import type { NavLine } from "./NavData";
import { FacebookIcon, InstagramIcon, MailIcon, PhoneIcon, TikTokIcon, YoutubeIcon, WhatsAppIcon } from "@/components/ui/icons";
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
    { href: social.youtube, label: "YouTube", Icon: YoutubeIcon },
  ].filter((s) => s.href);

  return (
    <footer className="relative isolate mt-20 overflow-hidden bg-[linear-gradient(180deg,var(--color-background),var(--c-deep)_16rem)] pt-12 text-ink">
      <div aria-hidden className="page-glow absolute inset-x-0 top-0 -z-10 h-64 bg-[radial-gradient(50%_50%_at_50%_50%,rgb(235_84_53/.12),transparent)]" />
      <div className="container-page grid grid-cols-1 gap-10 py-14 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className={locale === "ar" ? "[&_img]:h-11" : "[&_img]:h-16"}>{logo}</div>
          <p className="mt-4 max-w-sm leading-relaxed text-ink-muted">{loc(settings.homeText.aboutBlurb) || t("footer.about")}</p>
          {socials.length > 0 && (
            <div className="mt-6">
              <p className="mb-3 text-sm font-semibold">{t("footer.followUs")}</p>
              <ul className="flex gap-2">
                {socials.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noopener" aria-label={label} className="grid size-10 place-items-center rounded-pill border border-gold/30 text-gold transition-colors hover:border-gold hover:bg-gold/10">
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
            <li key={l.slug}><Link href={`/products/${l.slug}`} className="transition-colors hover:text-gold-soft">{l.name}</Link></li>
          ))}
          <li><Link href="/quick-order" className="transition-colors hover:text-gold-soft">{t("quick.title")}</Link></li>
          <li><Link href="/recipes" className="transition-colors hover:text-gold-soft">{t("nav.recipes")}</Link></li>
          <li><Link href="/blog" className="transition-colors hover:text-gold-soft">{t("nav.blog")}</Link></li>
          <li><Link href="/wholesale" className="transition-colors hover:text-gold-soft">{t("nav.wholesale")}</Link></li>
        </FooterCol>

        <FooterCol title={t("footer.info")} className="lg:col-span-2">
          {pages.includes("about") && <li><Link href="/about" className="transition-colors hover:text-gold-soft">{t("nav.about")}</Link></li>}
          <li><Link href="/faq" className="transition-colors hover:text-gold-soft">{t("nav.faq")}</Link></li>
          {pages.includes("shipping") && <li><Link href="/shipping" className="transition-colors hover:text-gold-soft">{t("footer.shipping")}</Link></li>}
          {pages.includes("returns") && <li><Link href="/returns" className="transition-colors hover:text-gold-soft">{t("footer.returns")}</Link></li>}
          {pages.includes("privacy") && <li><Link href="/privacy" className="transition-colors hover:text-gold-soft">{t("footer.privacy")}</Link></li>}
          {pages.includes("terms") && <li><Link href="/terms" className="transition-colors hover:text-gold-soft">{t("footer.terms")}</Link></li>}
        </FooterCol>

        <div className="lg:col-span-4">
          <FooterCol title={t("footer.contact")}>
            {telHref && (
              <li><a href={telHref} className="inline-flex items-center gap-2 transition-colors hover:text-gold-soft"><PhoneIcon className="size-4" /><span dir="ltr">{contact.phone}</span></a></li>
            )}
            {whatsappHref && (
              <li><a href={whatsappHref} target="_blank" rel="noopener" className="inline-flex items-center gap-2 transition-colors hover:text-gold-soft"><WhatsAppIcon className="size-4" />{t("common.whatsapp")}</a></li>
            )}
            {contact.email && (
              <li><a href={`mailto:${contact.email}`} className="inline-flex items-center gap-2 transition-colors hover:text-gold-soft"><MailIcon className="size-4" /><span dir="ltr">{contact.email}</span></a></li>
            )}
            {loc(contact.address) && <li className="text-balance text-ink-muted">{loc(contact.address)}</li>}
            {loc(contact.hours) && <li className="text-ink-muted">{loc(contact.hours)}</li>}
            <li><Link href="/contact" className="font-semibold underline-offset-4 transition-colors hover:text-gold-soft">{t("nav.contact")}</Link></li>
          </FooterCol>
          <div data-footer-newsletter className="glass mt-8 rounded-2xl p-5">
            <p className="font-display text-2xl font-bold">{loc(settings.homeText.newsletterTitle) || t("footer.newsletterTitle")}</p>
            <p className="mt-1 text-sm text-ink-muted">{loc(settings.homeText.newsletterText) || t("footer.newsletterText")}</p>
            <NewsletterForm />
          </div>
        </div>
      </div>
      <div className="container-page relative">
        <p aria-hidden dir="ltr" className="pointer-events-none text-center font-(family-name:--font-cormorant) text-[22vw] leading-none font-bold italic select-none lg:text-[17rem]">
          <span className="gold-text pe-[0.06em] opacity-80">Adurio</span><span className="align-super text-[0.25em] text-gold">®</span>
        </p>
        <p className="eyebrow pt-6 pb-10 text-center">{loc(settings.brand.since)}</p>
      </div>
      <div className="border-t border-gold/15">
        <p className="container-page py-5 text-center text-sm text-ink-muted">{t("footer.rights", { year })}</p>
      </div>
    </footer>
  );
}

function FooterCol({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <p className="eyebrow mb-5">{title}</p>
      <ul className="grid gap-2.5 text-ink-muted">{children}</ul>
    </div>
  );
}
