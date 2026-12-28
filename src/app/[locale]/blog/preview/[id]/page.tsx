import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { getSession } from "@/lib/auth";
import { getPosts, mapPost } from "@/lib/blog";
import { db } from "@/lib/db";
import { Article } from "@/components/blog/Article";

export const metadata: Metadata = { title: "Preview", robots: { index: false, follow: false } };

/** An article as visitors will see it, published or not. For signed-in admins only. */
export default async function BlogPreviewPage({ params }: PageProps<"/[locale]/blog/preview/[id]">) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  if (!(await getSession())) notFound();
  const row = await db.blogPost.findUnique({ where: { id } });
  if (!row) notFound();
  return <Article post={mapPost(row)} locale={locale} others={await getPosts()} />;
}
