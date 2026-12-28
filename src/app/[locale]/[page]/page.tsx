import { foundingYear } from "@/lib/founding-year";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPage } from "@/lib/catalog";
import { getSession } from "@/lib/auth";
import { clip, L } from "@/lib/format";
import { renderMarkdown } from "@/lib/markdown";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PageHero } from "@/components/luxe/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { getSiteSettings } from "@/lib/settings";
import { loc } from "@/config/site";

/** Admin-editable content pages (Pages & FAQ in the admin). Drafts are hidden from visitors; admins can preview them. */
const PAGES = ["about", "shipping", "returns", "privacy", "terms"] as const;

async function load(slug: string) {
  if (!(PAGES as readonly string[]).includes(slug)) return null;
  const p = await getPage(slug);
  if (!p) return null;
  if (p.isDraft && !(await getSession())) return null;
  return p;
}

export async function generateMetadata({ params }: PageProps<"/[locale]/[page]">): Promise<Metadata> {
  const { locale, page } = await params;
  const p = await load(page);
  if (!p) return {};
  return {
    title: L(p.title, locale),
    description: L(p.seoDesc, locale) || clip(L(p.body, locale).replace(/[#*_>`\[\]-]/g, "")) || undefined,
    alternates: { canonical: `/${locale}/${page}`, languages: { "ar-EG": `/ar/${page}`, en: `/en/${page}`, "x-default": `/ar/${page}` } },
    robots: p.isDraft ? { index: false, follow: false } : undefined,
  };
}

export default async function ContentPage({ params }: PageProps<"/[locale]/[page]">) {
  const { locale, page } = await params;
  setRequestLocale(locale);
  const [p, t, settings] = await Promise.all([load(page), getTranslations(), getSiteSettings()]);
  if (!p) notFound();
  const body = L(p.body, locale);
  return (
    <article>
      <PageHero crumbs={<Breadcrumbs items={[{ label: t("common.home"), href: "/" }, { label: L(p.title, locale) }]} />}
        eyebrow={page === "about" ? loc(settings.brand.since, locale) : t("eyebrow.faq")} title={L(p.title, locale)} ghost={page === "about" ? foundingYear(settings.brand.since) : "Adurio"} />
      <div className="container-page max-w-3xl py-14">
        {p.isDraft && <p className="mb-6 rounded-xl border border-gold/30 bg-gold/10 p-3 text-sm font-semibold">{t("common.draftNotice")}</p>}
        <Reveal className="prose-adurio prose-luxe text-lg">
          <div dangerouslySetInnerHTML={{ __html: renderMarkdown(body) }} />
        </Reveal>
      </div>
    </article>
  );
}
