import type { Metadata } from "next";
import { alexandria, outfit } from "@/theme/fonts";
import { tokensToCss } from "@/theme/tokens";
import { getSiteSettings } from "@/lib/settings";
import { getAdminLocale } from "@/admin/i18n";
import { AdminI18nProvider } from "@/admin/client-i18n";
import "../globals.css";

export const metadata: Metadata = {
  title: { default: "Adurio Admin", template: "%s · Adurio Admin" },
  robots: { index: false, follow: false },
  icons: { icon: "/favicon.png" },
};

export default async function AdminRootLayout({ children }: { children: React.ReactNode }) {
  const [locale, settings] = await Promise.all([getAdminLocale(), getSiteSettings()]);
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={`${alexandria.variable} ${outfit.variable}`}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: tokensToCss(settings.brand.colors) }} />
      </head>
      <body className="min-h-dvh bg-muted/50">
        <AdminI18nProvider locale={locale}>{children}</AdminI18nProvider>
      </body>
    </html>
  );
}
