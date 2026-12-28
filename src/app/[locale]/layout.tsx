import { PauseOffscreen } from "@/components/luxe/PauseOffscreen";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing, localeDir } from "@/i18n/routing";
import { alexandria, pageFonts } from "@/theme/fonts";
import { LOOK_BAR, lookScript } from "@/theme/look";
import { tokensToCss } from "@/theme/tokens";
import { getSiteSettings } from "@/lib/settings";
import { loc, siteUrl } from "@/config/site";
import { getCategories, getPublishedPageSlugs, getTasteGroups } from "@/lib/catalog";
import { NavDataProvider } from "@/components/layout/NavData";
import { Tracker } from "@/components/analytics/Tracker";
import { Pixels } from "@/components/analytics/Pixels";
import { Analytics } from "@vercel/analytics/next";
import { JsonLd } from "@/components/seo/JsonLd";
import { telLink, whatsappLink } from "@/lib/whatsapp";
import { Logo } from "@/components/brand/Logo";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PromoBar } from "@/components/layout/PromoBar";
import { ContactFab } from "@/components/layout/ContactFab";
import { Intro } from "@/components/luxe/Intro";
import { preload } from "react-dom";
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  const settings = await getSiteSettings();
  const name = loc(settings.brand.name, locale);
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: loc(settings.seo.title, locale) || t("siteTitle"), template: `%s | ${name}` },
    description: loc(settings.seo.description, locale) || t("siteDescription"),
    verification: settings.tracking.gscVerification ? { google: settings.tracking.gscVerification } : undefined,
    applicationName: name,
    alternates: {
      canonical: `/${locale}`,
      languages: { "ar-EG": "/ar", en: "/en", "x-default": "/ar" },
    },
    openGraph: {
      type: "website",
      siteName: name,
      locale: locale === "ar" ? "ar_EG" : "en_US",
      images: [{ url: settings.brand.ogImage || "/brand/og-default.png", width: 1200, height: 630, alt: name }],
    },
    twitter: { card: "summary_large_image" },
    icons: {
      icon: [{ url: "/favicon.png", type: "image/png", sizes: "48x48" }, { url: settings.brand.logo.mark, type: "image/svg+xml" }],
      apple: "/apple-touch-icon.png",
    },
  };
}

export const viewport: Viewport = {
  themeColor: LOOK_BAR.dark,
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  for (const href of pageFonts[locale] ?? []) preload(href, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });

  const [settings, t, categories, tastes, pages] = await Promise.all([
    getSiteSettings(), getTranslations("common"), getCategories(), getTasteGroups(), getPublishedPageSlugs(),
  ]);
  const whatsappHref = whatsappLink(settings.contact.whatsapp, loc(settings.whatsapp.general, locale));
  const telHref = telLink(settings.contact.phone);
  const name = loc(settings.brand.name, locale);
  const nav = {
    lines: categories.map((c) => ({ slug: c.slug, name: loc(c.name, locale), blurb: loc(c.blurb, locale), color: c.color, image: c.showcase.find((x) => x.image?.kind === "CUTOUT")?.image?.url })),
    tastes: tastes.map((g) => ({ slug: g.slug, name: loc(g.name, locale) })),
  };

  return (
    <html lang={locale} dir={localeDir(locale)} className={`${alexandria.variable} luxe`} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col">
        {/* Kept out of <head>: with a <head> here React lost its place while hydrating on slow loads and rebuilt the whole page. */}
        <style id="brand-tokens" dangerouslySetInnerHTML={{ __html: tokensToCss(settings.brand.colors, "luxe") }} />
        <script id="look-run" dangerouslySetInnerHTML={{ __html: lookScript }} />
        <Intro logo={<Logo logo={settings.brand.logo} locale={locale} tone="dark" alt="" priority />} since={loc(settings.brand.since, locale)} />
        <NextIntlClientProvider>
          <NavDataProvider value={nav}>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[60] focus:rounded-pill focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary">
            {t("skipToContent")}
          </a>
          <PromoBar promo={settings.promo} locale={locale} href={whatsappHref} />
          <Header
            logo={<Logo logo={settings.brand.logo} locale={locale} alt={name} priority />}
            whatsappHref={whatsappHref}
            telHref={telHref}
          />
          <main id="main" className="flex-1">
            {children}
          </main>
          <PauseOffscreen />
          <Footer
            settings={settings}
            locale={locale}
            logo={<Logo logo={settings.brand.logo} locale={locale} tone="dark" alt={name} />}
            whatsappHref={whatsappHref}
            telHref={telHref}
            lines={nav.lines}
            pages={pages}
          />
          <ContactFab whatsappHref={whatsappHref} telHref={telHref} />
          <Tracker />
          </NavDataProvider>
        </NextIntlClientProvider>
        <JsonLd data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              "@id": `${siteUrl()}/#organization`,
              name,
              url: siteUrl(),
              logo: settings.brand.logo.mark.startsWith("http") ? settings.brand.logo.mark : `${siteUrl()}${settings.brand.logo.mark}`,
              ...(Object.values(settings.social).some(Boolean) ? { sameAs: Object.values(settings.social).filter(Boolean) } : {}),
              ...(settings.contact.phone ? { contactPoint: { "@type": "ContactPoint", telephone: settings.contact.phone, contactType: "customer service", areaServed: "EG", availableLanguage: ["ar", "en"] } } : {}),
            },
            {
              "@type": "WebSite",
              "@id": `${siteUrl()}/#website`,
              url: `${siteUrl()}/${locale}`,
              name,
              inLanguage: locale === "ar" ? "ar-EG" : "en",
              publisher: { "@id": `${siteUrl()}/#organization` },
              potentialAction: { "@type": "SearchAction", target: `${siteUrl()}/${locale}/products?q={search_term_string}`, "query-input": "required name=search_term_string" },
            },
          ],
        }} />
        <Pixels tracking={settings.tracking} />
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  );
}
