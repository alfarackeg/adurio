import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { getPosts, inLocale, postLocales } from "@/lib/blog";
import { L } from "@/lib/format";
import { Article } from "@/components/blog/Article";

const find = async (slug: string) => (await getPosts()).find((p) => p.slug === slug);

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/blog/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = await find(slug);
  if (!p || !inLocale(p, locale)) return {};
  const langs = postLocales(p);
  const at = (l: string) => `/${l}/blog/${slug}`;
  const title = p.seoTitle[locale as "ar" | "en"] || L(p.title, locale);
  const description = p.excerpt[locale as "ar" | "en"] || undefined;
  return {
    title, description,
    alternates: { canonical: at(locale), languages: { ...(langs.includes("ar") && { "ar-EG": at("ar") }), ...(langs.includes("en") && { en: at("en") }), "x-default": at(langs[0]) } },
    openGraph: { type: "article", title, description, url: at(locale), publishedTime: p.publishedAt, modifiedTime: p.updatedAt },
  };
}

export default async function BlogPostPage({ params }: PageProps<"/[locale]/blog/[slug]">) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const post = await find(slug);
  if (!post) notFound();
  // Not written in this language: the blog's list is more use than an error page, and the language button leads here too.
  if (!inLocale(post, locale)) redirect(`/${locale}/blog`);
  return <Article post={post} locale={locale} others={await getPosts()} />;
}
