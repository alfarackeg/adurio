import { getTranslations } from "next-intl/server";
import { siteUrl } from "@/config/site";
import { inLocale, postDate, postLinks, readMinutes, type PostDTO } from "@/lib/blog";
import { L } from "@/lib/format";
import { headings, renderMarkdown } from "@/lib/markdown";
import { getSiteSettings } from "@/lib/settings";
import { loc } from "@/config/site";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ProductCard, ProductGrid } from "@/components/product/ProductCard";
import { RecipeCard } from "@/components/recipe/RecipeCard";
import { JsonLd, breadcrumbLd } from "@/components/seo/JsonLd";
import { BlogCover } from "./BlogCover";
import { PostCard } from "./PostCard";
import "./article.css";

/** One article, on its public page and in the admin's preview. */
export async function Article({ post, locale, others }: { post: PostDTO; locale: string; others: PostDTO[] }) {
  const [t, settings, { products, recipes }] = await Promise.all([getTranslations(), getSiteSettings(), postLinks(post)]);
  const title = L(post.title, locale), body = L(post.body, locale), excerpt = L(post.excerpt, locale);
  const toc = headings(body);
  const base = siteUrl(), url = `${base}/${locale}/blog/${post.slug}`;
  const brand = { "@type": "Organization", name: loc(settings.brand.name, locale), url: base, logo: { "@type": "ImageObject", url: `${base}/icon-512.png` } };
  // A small edit on the day it came out is not an update worth showing.
  const updated = Date.parse(post.updatedAt) - Date.parse(post.publishedAt) > 2 * 864e5;
  const more = others.filter((p) => p.id !== post.id && inLocale(p, locale)).slice(0, 3);
  return (
    <article>
      <header className="relative isolate -mt-[var(--header-h)] overflow-hidden pt-[var(--header-h)]">
        <div aria-hidden className="page-glow melt-bottom absolute inset-0 -z-20" style={{ background: `radial-gradient(60% 80% at 50% 20%, color-mix(in oklab, ${products[0]?.color ?? "#EB5435"} 24%, transparent), transparent 72%)` }} />
        <div className="container-page pt-8 pb-10">
          <Breadcrumbs items={[{ label: t("common.home"), href: "/" }, { label: t("blog.title"), href: "/blog" }, { label: title }]} />
          {!post.published && <p className="mx-auto mt-6 max-w-3xl rounded-xl border border-gold/30 bg-gold/10 p-3 text-sm font-semibold">{t("blog.draft")}</p>}
          <div className="mx-auto mt-10 max-w-3xl">
            <h1 className="text-[clamp(2rem,4.6vw,3.6rem)] leading-[1.15] text-balance rtl:leading-[1.4]">{title}</h1>
            {excerpt && <p className="mt-5 text-lg leading-relaxed text-ink-muted">{excerpt}</p>}
            <p className="mt-5 text-sm text-ink-muted">
              <time dateTime={post.publishedAt}>{postDate(post.publishedAt, locale)}</time> · {t("blog.minutes", { n: readMinutes(body) })}
              {updated && <> · {t("blog.updated", { date: postDate(post.updatedAt, locale) })}</>}
            </p>
          </div>
          <div className="relative mx-auto mt-10 aspect-[16/10] max-w-5xl overflow-hidden rounded-[1.6rem] border border-gold/20 sm:aspect-[16/8]">
            <BlogCover cover={post.cover} title={title} products={products} priority sizes="(min-width: 1024px) 64rem, 100vw" />
          </div>
        </div>
      </header>

      <div className="container-page">
        <div className="mx-auto max-w-3xl">
          {toc.length > 2 && (
            <details className="group mb-10 rounded-[1.2rem] border border-gold/25 bg-surface">
              <summary className="cursor-pointer px-5 py-4 font-semibold">{t("blog.toc")}</summary>
              <ol className="space-y-1 px-5 pb-5">
                {toc.map((h) => <li key={h.id}><a href={`#${h.id}`} className="block py-1.5 text-ink-muted transition-colors hover:text-gold">{h.text}</a></li>)}
              </ol>
            </details>
          )}
          <div className="prose-adurio blog-body text-[1.0625rem] sm:text-lg" dangerouslySetInnerHTML={{ __html: renderMarkdown(body, { locale, anchors: true }) }} />
        </div>

        {products.length > 0 && (
          <section className="mt-20">
            <h2 className="mb-8 text-4xl">{t("blog.products")}</h2>
            <ProductGrid>{products.map((p) => <ProductCard key={p.id} p={p} />)}</ProductGrid>
          </section>
        )}
        {recipes.length > 0 && (
          <section className="mt-20">
            <h2 className="mb-8 text-4xl">{t("blog.recipes")}</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{recipes.map((r) => <RecipeCard key={r.id} r={r} />)}</div>
          </section>
        )}
        {more.length > 0 && (
          <section className="mt-20">
            <h2 className="mb-8 text-4xl">{t("blog.more")}</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{more.map((p) => <PostCard key={p.id} post={p} locale={locale} />)}</div>
          </section>
        )}
      </div>

      {post.published && (
        <>
          <JsonLd data={{
            "@context": "https://schema.org", "@type": "BlogPosting", headline: title, ...(excerpt && { description: excerpt }), url, mainEntityOfPage: url,
            image: [post.cover ? new URL(post.cover, base).href : `${url}/opengraph-image`],
            datePublished: post.publishedAt, dateModified: post.updatedAt, inLanguage: locale === "ar" ? "ar-EG" : "en", author: brand, publisher: brand,
          }} />
          <JsonLd data={breadcrumbLd([{ name: t("common.home"), url: `${base}/${locale}` }, { name: t("blog.title"), url: `${base}/${locale}/blog` }, { name: title, url }])} />
        </>
      )}
    </article>
  );
}
