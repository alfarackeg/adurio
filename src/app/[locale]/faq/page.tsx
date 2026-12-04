import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getFaq } from "@/lib/catalog";
import { L } from "@/lib/format";
import { renderMarkdown } from "@/lib/markdown";
import { Link } from "@/i18n/navigation";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { ChevronDownIcon } from "@/components/ui/icons";
import { buttonClass } from "@/components/ui/Button";

export async function generateMetadata({ params }: PageProps<"/[locale]/faq">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "faq" });
  return { title: t("title"), description: t("subtitle"), alternates: { canonical: `/${locale}/faq`, languages: { "ar-EG": "/ar/faq", en: "/en/faq", "x-default": "/ar/faq" } } };
}

export default async function FaqPage({ params }: PageProps<"/[locale]/faq">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, faq] = await Promise.all([getTranslations(), getFaq()]);
  const items = faq.filter((f) => L(f.q, locale) && L(f.a, locale));
  return (
    <div className="container-page max-w-3xl py-8">
      <Breadcrumbs items={[{ label: t("common.home"), href: "/" }, { label: t("faq.title") }]} />
      <h1 className="mt-4 text-4xl font-black">{t("faq.title")}</h1>
      <p className="mt-2 text-ink-muted">{t("faq.subtitle")}</p>
      <div className="mt-8 space-y-3">
        {items.map((f, i) => (
          <details key={f.id} className="group rounded-card border border-line bg-surface open:shadow-card" open={i === 0}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-bold [&::-webkit-details-marker]:hidden">
              {L(f.q, locale)}
              <ChevronDownIcon className="size-5 shrink-0 transition-transform group-open:rotate-180" />
            </summary>
            <div className="prose-adurio px-5 pb-5 text-ink-muted" dangerouslySetInnerHTML={{ __html: renderMarkdown(L(f.a, locale)) }} />
          </details>
        ))}
      </div>
      <div className="mt-10 rounded-card bg-primary-soft p-6 text-center">
        <p className="font-bold">{t("faq.more")}</p>
        <Link href="/contact" className={buttonClass("primary", "md", "mt-4")}>{t("nav.contact")}</Link>
      </div>
      {items.length > 0 && (
        <JsonLd data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: items.map((f) => ({ "@type": "Question", name: L(f.q, locale), acceptedAnswer: { "@type": "Answer", text: L(f.a, locale) } })),
        }} />
      )}
    </div>
  );
}
