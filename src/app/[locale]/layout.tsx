import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing, localeDir } from "@/i18n/routing";
import { alexandria, outfit } from "@/theme/fonts";
import { colors, tokensToCss } from "@/theme/tokens";
import { getSiteSettings } from "@/lib/settings";
import { siteUrl } from "@/config/site";
import { telLink, whatsappLink } from "@/lib/whatsapp";
import { Logo } from "@/components/brand/Logo";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PromoBar } from "@/components/layout/PromoBar";
import { ContactFab } from "@/components/layout/ContactFab";
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  const settings = await getSiteSettings();
  const name = locale === "ar" ? settings.brand.name.ar : settings.brand.name.en;
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: t("siteTitle"), template: `%s | ${name}` },
    description: t("siteDescription"),
    applicationName: name,
    alternates: {
      canonical: `/${locale}`,
      languages: { "ar-EG": "/ar", en: "/en", "x-default": "/ar" },
    },
    openGraph: {
      type: "website",
      siteName: name,
      locale: locale === "ar" ? "ar_EG" : "en_US",
      images: [{ url: "/brand/og-default.png", width: 1200, height: 630, alt: name }],
    },
    twitter: { card: "summary_large_image" },
    icons: {
      icon: [{ url: "/favicon.png", type: "image/png", sizes: "48x48" }, { url: settings.brand.logo.mark, type: "image/svg+xml" }],
      apple: "/apple-touch-icon.png",
    },
  };
}

export const viewport: Viewport = {
  themeColor: colors.primary,
  width: "device-width",
  initialScale: 1,
};

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const [settings, t] = await Promise.all([getSiteSettings(), getTranslations("common")]);
  const whatsappHref = whatsappLink(
    settings.contact.whatsapp,
    locale === "ar" ? "أهلًا أدوريو، عايز أطلب:" : "Hello Adurio, I'd like to order:",
  );
  const telHref = telLink(settings.contact.phone);
  const name = locale === "ar" ? settings.brand.name.ar : settings.brand.name.en;

  return (
    <html lang={locale} dir={localeDir(locale)} className={`${alexandria.variable} ${outfit.variable}`}>
      <head>
        <style id="brand-tokens" dangerouslySetInnerHTML={{ __html: tokensToCss(settings.brand.colors) }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <NextIntlClientProvider>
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
          <Footer
            settings={settings}
            locale={locale}
            logo={<Logo logo={settings.brand.logo} locale={locale} tone="dark" alt={name} />}
            whatsappHref={whatsappHref}
            telHref={telHref}
          />
          <ContactFab whatsappHref={whatsappHref} telHref={telHref} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
