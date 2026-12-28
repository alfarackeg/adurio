import Link from "next/link";
import { notFound } from "next/navigation";
import { siteUrl } from "@/config/site";
import { requireAdmin } from "@/lib/auth";
import { getProducts, getRecipes } from "@/lib/catalog";
import { db } from "@/lib/db";
import { getAT } from "@/admin/i18n";
import { PageHeader } from "@/admin/PageHeader";
import { btn } from "@/admin/styles";
import { BlogForm } from "./BlogForm";

export const metadata = { title: "Article" };

export default async function BlogEditPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const t = await getAT();
  const { id } = await params;
  const isNew = id === "new";
  const [post, products, recipes] = await Promise.all([isNew ? null : db.blogPost.findUnique({ where: { id } }), getProducts(), getRecipes()]);
  if (!isNew && !post) notFound();
  const lang = post && !(post.titleAr && post.bodyAr) && post.titleEn ? "en" : "ar";
  return (
    <div className="max-w-4xl">
      <PageHeader
        title={isNew ? t("New article") : t("Edit article")}
        actions={<>
          {post?.published && <a href={`/${lang}/blog/${post.slug}`} target="_blank" className={btn("outline")}>{t("View on site")}</a>}
          <Link href="/admin/blog" className={btn("ghost")}>{t("Back")}</Link>
        </>}
      />
      <BlogForm
        key={post?.id ?? "new"}
        site={siteUrl().replace(/^https?:\/\//, "")}
        post={post && {
          id: post.id, slug: post.slug, titleAr: post.titleAr, titleEn: post.titleEn, excerptAr: post.excerptAr, excerptEn: post.excerptEn, bodyAr: post.bodyAr, bodyEn: post.bodyEn,
          seoTitleAr: post.seoTitleAr, seoTitleEn: post.seoTitleEn, cover: post.cover ?? "", products: post.products, recipes: post.recipes, published: post.published,
          date: post.publishedAt.toISOString().slice(0, 10),
        }}
        products={products.map((p) => ({ key: `${p.line}/${p.slug}`, ar: `${p.name.ar} · ${p.lineName.ar}`, en: `${p.name.en} · ${p.lineName.en}` }))}
        recipes={recipes.map((r) => ({ key: r.slug, ar: r.title.ar, en: r.title.en }))}
      />
    </div>
  );
}
