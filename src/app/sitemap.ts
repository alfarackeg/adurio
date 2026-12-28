import type { MetadataRoute } from "next";
import { getCategories, getProducts, getPublishedPageSlugs, getRecipes } from "@/lib/catalog";
import { getPosts, postLocales } from "@/lib/blog";
import { siteUrl } from "@/config/site";

export const revalidate = 3600;

/** Every public page in both languages, with hreflang alternates. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [categories, products, recipes, pages, posts] = await Promise.all([getCategories(), getProducts(), getRecipes(), getPublishedPageSlugs(), getPosts()]);
  const entry = (path: string, opts: { lastModified?: string; priority?: number } = {}): MetadataRoute.Sitemap[number] => ({
    url: `${base}/ar${path}`,
    lastModified: opts.lastModified,
    priority: opts.priority,
    alternates: { languages: { "ar-EG": `${base}/ar${path}`, en: `${base}/en${path}`, "x-default": `${base}/ar${path}` } },
  });
  return [
    entry("", { priority: 1 }),
    entry("/products", { priority: 0.9 }),
    ...categories.map((c) => entry(`/products/${c.slug}`, { priority: 0.8 })),
    ...products.map((p) => entry(`/products/${p.line}/${p.slug}`, { priority: 0.7 })),
    entry("/quick-order", { priority: 0.6 }),
    entry("/recipes", { priority: 0.6 }),
    ...recipes.map((r) => entry(`/recipes/${r.slug}`, { lastModified: r.updatedAt, priority: 0.5 })),
    ...(posts.length ? [entry("/blog", { lastModified: posts[0].publishedAt, priority: 0.6 })] : []),
    ...posts.flatMap((p) => {
      const langs = postLocales(p);
      const at = (l: string) => `${base}/${l}/blog/${p.slug}`;
      return langs.length ? [{ url: at(langs[0]), lastModified: p.updatedAt, priority: 0.6, alternates: { languages: { ...(langs.includes("ar") && { "ar-EG": at("ar") }), ...(langs.includes("en") && { en: at("en") }), "x-default": at(langs[0]) } } }] : [];
    }),
    entry("/wholesale", { priority: 0.7 }),
    entry("/contact", { priority: 0.5 }),
    entry("/faq", { priority: 0.5 }),
    ...pages.map((s) => entry(`/${s}`, { priority: 0.3 })),
  ];
}
