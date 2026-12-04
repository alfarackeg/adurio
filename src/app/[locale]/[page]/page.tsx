import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPage } from "@/lib/catalog";
import { getSession } from "@/lib/auth";
import { L } from "@/lib/format";
import { renderMarkdown } from "@/lib/markdown";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";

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
    description: L(p.seoDesc, locale) || undefined,
    alternates: { canonical: `/${locale}/${page}`, languages: { "ar-EG": `/ar/${page}`, en: `/en/${page}`, "x-default": `/ar/${page}` } },
    robots: p.isDraft ? { index: false, follow: false } : undefined,
  };
}

export default async function ContentPage({ params }: PageProps<"/[locale]/[page]">) {
  const { locale, page } = await params;
  setRequestLocale(locale);
  const [p, t] = await Promise.all([load(page), getTranslations()]);
  if (!p) notFound();
  const body = L(p.body, locale);
  return (
    <article className="container-page max-w-3xl py-8">
      <Breadcrumbs items={[{ label: t("common.home"), href: "/" }, { label: L(p.title, locale) }]} />
      {p.isDraft && <p className="mt-4 rounded-md bg-accent-soft p-3 text-sm font-semibold">{t("common.draftNotice")}</p>}
      <h1 className="mt-4 text-4xl font-black">{L(p.title, locale)}</h1>
      <div className="prose-adurio mt-6 text-lg" dangerouslySetInnerHTML={{ __html: renderMarkdown(body) }} />
    </article>
  );
}
