import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getFaq } from "@/lib/catalog";
import { L } from "@/lib/format";
import { renderMarkdown } from "@/lib/markdown";
import { Link } from "@/i18n/navigation";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PageHero } from "@/components/luxe/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { JsonLd } from "@/components/seo/JsonLd";
import { ChevronDownIcon } from "@/components/ui/icons";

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
    <>
      <PageHero crumbs={<Breadcrumbs items={[{ label: t("common.home"), href: "/" }, { label: t("faq.title") }]} />}
        eyebrow={t("eyebrow.faq")} title={t("faq.title")} subtitle={t("faq.subtitle")} ghost={locale === "ar" ? "Adurio" : "FAQ"} />
      <div className="container-page max-w-3xl py-14">
        <div className="space-y-3">
          {items.map((f, i) => (
            <Reveal key={f.id} delay={Math.min(i, 6) * 0.05}>
              <details className="group glass rounded-[1.4rem] transition open:border-gold/40 open:shadow-[0_0_50px_-20px_rgb(var(--gleam)/.5)]" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-center gap-5 p-5 sm:p-6 [&::-webkit-details-marker]:hidden">
                  <span className="font-display text-2xl font-bold text-gold/50 transition group-open:text-gold">{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex-1 text-lg font-bold">{L(f.q, locale)}</span>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-gold/40 text-gold transition-transform duration-500 group-open:rotate-180"><ChevronDownIcon className="size-4" /></span>
                </summary>
                <div className="prose-adurio px-6 pb-6 text-ink-muted sm:ps-[4.6rem]" dangerouslySetInnerHTML={{ __html: renderMarkdown(L(f.a, locale)) }} />
              </details>
            </Reveal>
          ))}
        </div>
        <Reveal className="glass relative mt-14 overflow-hidden rounded-[1.6rem] p-8 text-center">
          <div aria-hidden className="page-glow absolute -top-20 left-1/2 size-60 -translate-x-1/2 rounded-full bg-primary/30 blur-3xl" />
          <p className="relative font-display text-3xl font-bold">{t("faq.more")}</p>
          <Link href="/contact" className="lux-btn relative mt-6">{t("nav.contact")}</Link>
        </Reveal>
      </div>
      {items.length > 0 && (
        <JsonLd data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: items.map((f) => ({ "@type": "Question", name: L(f.q, locale), acceptedAnswer: { "@type": "Answer", text: L(f.a, locale) } })),
        }} />
      )}
    </>
  );
}
