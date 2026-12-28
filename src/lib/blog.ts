import "server-only";
import { unstable_cache } from "next/cache";
import type { Localized } from "@/config/site";
import type { BlogPost } from "@/generated/prisma/client";
import { CONTENT_TAG } from "./cache";
import { getProducts, getRecipes, type ProductCardDTO, type RecipeCardDTO } from "./catalog";
import { db } from "./db";

export type PostDTO = {
  id: string; slug: string; title: Localized; excerpt: Localized; body: Localized; seoTitle: Localized; cover: string | null;
  products: string[]; recipes: string[]; published: boolean; publishedAt: string; updatedAt: string;
};

export const mapPost = (p: BlogPost): PostDTO => ({
  id: p.id, slug: p.slug, title: { ar: p.titleAr, en: p.titleEn }, excerpt: { ar: p.excerptAr, en: p.excerptEn }, body: { ar: p.bodyAr, en: p.bodyEn },
  seoTitle: { ar: p.seoTitleAr, en: p.seoTitleEn }, cover: p.cover, products: p.products, recipes: p.recipes, published: p.published,
  publishedAt: p.publishedAt.toISOString(), updatedAt: p.updatedAt.toISOString(),
});

const BUILD = process.env.VERCEL_DEPLOYMENT_ID || process.env.VERCEL_GIT_COMMIT_SHA || `local-${process.pid}`;

/** Published articles, newest first. */
export const getPosts = unstable_cache(
  async (): Promise<PostDTO[]> => {
    try {
      return (await db.blogPost.findMany({ where: { published: true }, orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }] })).map(mapPost);
    } catch (e) {
      console.warn("[blog] posts failed:", (e as Error).message);
      return [];
    }
  },
  ["blog-posts", BUILD],
  { tags: [CONTENT_TAG], revalidate: 3600 },
);

type Lang = "ar" | "en";
/** An article exists in a language once it has a title and a text in it; nothing is shown in the wrong language. */
export const inLocale = (p: PostDTO, locale: string) => !!(p.title[locale as Lang] && p.body[locale as Lang]);
export const postLocales = (p: PostDTO) => (["ar", "en"] as const).filter((l) => inLocale(p, l));

/** The products and recipes an article links to, in the order chosen; ones no longer on the site are left out. */
export async function postLinks(p: PostDTO): Promise<{ products: ProductCardDTO[]; recipes: RecipeCardDTO[] }> {
  const [products, recipes] = await Promise.all([getProducts(), p.recipes.length ? getRecipes() : []]);
  return {
    products: p.products.flatMap((k) => products.find((x) => `${x.line}/${x.slug}` === k) ?? []),
    recipes: p.recipes.flatMap((s) => recipes.find((x) => x.slug === s) ?? []),
  };
}

export const readMinutes = (body: string) => Math.max(1, Math.round(body.split(/\s+/).length / 200));
export const postDate = (iso: string, locale: string) =>
  new Date(iso).toLocaleDateString(locale === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Cairo" });
