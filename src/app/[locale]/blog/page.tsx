import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPosts, inLocale } from "@/lib/blog";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PageHero } from "@/components/luxe/PageHero";
import { PostCard } from "@/components/blog/PostCard";

export async function generateMetadata({ params }: PageProps<"/[locale]/blog">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "blog" });
  return { title: t("title"), description: t("subtitle"), alternates: { canonical: `/${locale}/blog`, languages: { "ar-EG": "/ar/blog", en: "/en/blog", "x-default": "/ar/blog" } } };
}

export default async function BlogPage({ params }: PageProps<"/[locale]/blog">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, all] = await Promise.all([getTranslations(), getPosts()]);
  const posts = all.filter((p) => inLocale(p, locale));
  // The newest one leads, once there are enough others to fill a row under it.
  const lead = posts.length > 2 ? posts[0] : null;
  const rest = lead ? posts.slice(1) : posts;
  return (
    <>
      <PageHero crumbs={<Breadcrumbs items={[{ label: t("common.home"), href: "/" }, { label: t("blog.title") }]} />}
        eyebrow={t("blog.eyebrow")} title={t("blog.title")} subtitle={t("blog.subtitle")} ghost={locale === "ar" ? "Adurio" : "Blog"} />
      <div className="container-page pb-14">
        {!posts.length && <p className="text-ink-muted">{t("blog.empty")}</p>}
        {lead && <div className="mb-6"><PostCard post={lead} locale={locale} wide priority /></div>}
        <div className={`grid gap-6 sm:grid-cols-2 ${lead ? "lg:grid-cols-3" : ""}`}>{rest.map((p, i) => <PostCard key={p.id} post={p} locale={locale} priority={!lead && i === 0} />)}</div>
      </div>
    </>
  );
}
