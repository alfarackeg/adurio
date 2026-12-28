import "server-only";
import { unstable_cache } from "next/cache";
import type { Localized } from "@/config/site";
import { db } from "./db";
import type { Prisma } from "@/generated/prisma/client";
import { CONTENT_TAG } from "./cache";
import { newYear } from "./founding-year";
import { newPhotos, replacementFor } from "./new-photos";
import { isFeatured, listProducts, withListPrice } from "./price-overlay";
import { faq } from "../../prisma/seed-data";
import { fromList, isFinish, listRecipes } from "./recipe-overlay";
import { usesOf } from "./uses";

const L = (ar: string, en: string): Localized => ({ ar: newYear(ar), en: newYear(en) });
// Each deployment re-runs the seed, so its cache entries must not be shared with older deployments.
const BUILD = process.env.VERCEL_DEPLOYMENT_ID || process.env.VERCEL_GIT_COMMIT_SHA || `local-${process.pid}`;
const cached = <A extends unknown[], R>(fn: (...a: A) => Promise<R>, key: string) =>
  unstable_cache(fn, [key, BUILD], { tags: [CONTENT_TAG], revalidate: 3600 });

/** Never let a DB outage take the whole site down: log and return a fallback. */
async function safe<T>(label: string, fallback: T, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    console.warn(`[catalog] ${label} failed:`, (e as Error).message);
    return fallback;
  }
}

// ---------------- Types ----------------

export type VariantDTO = { id: string; label: Localized; price: number | null; sku: string };
export type ImageDTO = { id: string; url: string; alt: Localized; kind: "CUTOUT" | "LIFESTYLE"; width: number | null; height: number | null; blur: string | null };
export type ProductCardDTO = {
  id: string;
  slug: string;
  line: string;
  lineName: Localized;
  name: Localized;
  color: string;
  image: ImageDTO | null;
  variants: VariantDTO[];
  featured: boolean;
  sugarFree: boolean;
  tastes: string[];
  /** What it is good for ("coffee", "mojito"…), see lib/uses.ts. */
  uses: string[];
  sortOrder: number;
};
export type ProductDTO = ProductCardDTO & {
  description: Localized;
  bestUsedIn: Localized;
  amazonUrl: string | null;
  seoTitle: Localized;
  seoDesc: Localized;
  images: ImageDTO[];
  pairsWith: ProductCardDTO[];
  recipes: RecipeCardDTO[];
  updatedAt: string;
};
export type CategoryDTO = {
  id: string;
  slug: string;
  name: Localized;
  blurb: Localized;
  intro: Localized;
  image: string | null;
  color: string;
  seoTitle: Localized;
  seoDesc: Localized;
  count: number;
  /** Up to three products shown on the line's card — products with a photo first. */
  showcase: { slug: string; name: Localized; color: string; image: ImageDTO | null }[];
};
export type TasteDTO = { slug: string; name: Localized };
export type RecipeCardDTO = {
  id: string; slug: string; kind: "DRINK" | "DESSERT"; title: Localized; summary: Localized; image: string | null; prepMinutes: number | null; servings: number | null; updatedAt: string;
  /** Kind of drink, read from the title, and the taste of its main product: what the recipe filters go by. */
  uses: string[]; tastes: string[];
  /** Adurio products used in the recipe (first ones first) — their photos dress the card when the recipe has no photo. */
  products: { id: string; slug: string; name: Localized; color: string; image: ImageDTO | null }[];
};
export type RecipeDTO = RecipeCardDTO & {
  steps: Localized;
  notes: Localized;
  ingredients: { text: Localized; product: ProductCardDTO | null }[];
};

// ---------------- Mappers ----------------

const productInclude = {
  category: true,
  variants: { orderBy: { sortOrder: "asc" } },
  images: { orderBy: [{ isMain: "desc" }, { sortOrder: "asc" }] },
  tasteGroups: { select: { slug: true } },
} satisfies Prisma.ProductInclude;

type ProductRow = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

const mapImage = (i: ProductRow["images"][number]): ImageDTO => ({
  id: i.id, url: i.url, alt: L(i.altAr, i.altEn), kind: i.kind, width: i.width, height: i.height, blur: i.blur, ...replacementFor(i.url),
});

/** What a product needs in a query for its photo to be found. */
const photoSelect = {
  id: true, slug: true, nameAr: true, nameEn: true, brandColor: true, active: true,
  category: { select: { slug: true, active: true } },
  tasteGroups: { select: { slug: true } },
  images: { orderBy: [{ isMain: "desc" }, { sortOrder: "asc" }] },
} satisfies Prisma.ProductSelect;
type PhotoRow = Prisma.ProductGetPayload<{ select: typeof photoSelect }>;

/**
 * A product's photos. Until launch, a new bundled photo stands in when it has none; the first production deployment saves those
 * in the database (seedProductPhotos), and from then on the admin decides.
 */
function mapImages(p: Pick<PhotoRow, "id" | "slug" | "nameAr" | "nameEn" | "images"> & { category: { slug: string } }): ImageDTO[] {
  if (p.images.length) return p.images.map(mapImage);
  const photo = process.env.VERCEL_ENV !== "production" && newPhotos[`${p.category.slug}/${p.slug}`];
  return photo ? [{ id: `new-${p.id}`, alt: L(p.nameAr, p.nameEn), kind: "CUTOUT", ...photo }] : [];
}

/** The one photo that stands for the product everywhere: cards, line covers, menus and recipes. */
function mainImage(p: Parameters<typeof mapImages>[0]): ImageDTO | null {
  const images = mapImages(p);
  return images.find((i) => i.kind === "CUTOUT") ?? images[0] ?? null;
}

/** Only products with a photo are shown to visitors (Feras, 2026-12-28). One comes back by itself once a photo is added in the admin. */
const shown = <T extends { image: ImageDTO | null }>(list: T[]) => list.filter((p) => p.image);

function mapCard(p: ProductRow): ProductCardDTO {
  return {
    id: p.id,
    slug: p.slug,
    line: p.category.slug,
    lineName: L(p.category.nameAr, p.category.nameEn),
    name: L(p.nameAr, p.nameEn),
    color: p.brandColor,
    image: mainImage(p),
    variants: withListPrice(p.category.slug, p.slug, p.variants.map((v) => ({ id: v.id, label: L(v.labelAr, v.labelEn), price: v.price === null ? null : Number(v.price), sku: v.sku }))),
    featured: isFeatured(p.category.slug, p.slug, p.featured),
    sugarFree: p.sugarFree,
    tastes: p.tasteGroups.map((t) => t.slug),
    uses: usesOf(p.bestUsedInEn, p.bestUsedInAr),
    sortOrder: p.sortOrder,
  };
}

const recipeProducts = {
  ingredients: { orderBy: { sortOrder: "asc" }, include: { product: { select: photoSelect } } },
} satisfies Prisma.RecipeInclude;
type RecipeRow = Prisma.RecipeGetPayload<object> & { ingredients: { textEn: string; product: PhotoRow | null }[] };

/** A product of ours that visitors can't see for want of a photo. */
const hiddenProduct = (p: Parameters<typeof mainImage>[0] | null) => !!p && !mainImage(p);
/** A recipe goes with the product it needs. One that is only an optional finish is left out of the ingredients instead. */
const needsHidden = (list: { textEn: string; product: Parameters<typeof mainImage>[0] | null }[]) => list.some((i) => hiddenProduct(i.product) && !isFinish(i.textEn));

const mapRecipeCard = (r: RecipeRow): RecipeCardDTO => ({
  id: r.id, slug: r.slug, kind: r.kind, title: L(r.titleAr, r.titleEn), summary: L(r.summaryAr, r.summaryEn), image: r.image, prepMinutes: r.prepMinutes, servings: r.servings, updatedAt: r.updatedAt.toISOString(),
  uses: usesOf(r.titleEn, r.titleAr), tastes: r.ingredients.find((i) => i.product)?.product?.tasteGroups.map((g) => g.slug) ?? [],
  products: r.ingredients.flatMap(({ product: p }) => (p && p.active && p.category.active && mainImage(p) ? [{ id: p.id, slug: p.slug, name: L(p.nameAr, p.nameEn), color: p.brandColor, image: mainImage(p) }] : [])),
});

/** Recipes whose main product (or own photo) can be shown come first. */
const pictured = (r: RecipeCardDTO) => Number(!!(r.image || r.products[0]?.image));

const hiddenRecipes = async () => new Set((await db.recipe.findMany({ where: { published: false }, select: { slug: true } })).map((r) => r.slug));

// ---------------- Queries ----------------

export const getCategories = cached(
  () =>
    safe("categories", [] as CategoryDTO[], async () => {
      const rows = await db.category.findMany({
        where: { active: true },
        orderBy: { sortOrder: "asc" },
        include: {
          products: {
            where: { active: true },
            orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
            select: photoSelect,
          },
        },
      });
      return rows.map((c) => {
        const listed = listProducts({ slug: c.slug, name: L(c.nameAr, c.nameEn) }, new Set(c.products.map((p) => p.slug)));
        const products = [...c.products.map((p) => ({ slug: p.slug, name: L(p.nameAr, p.nameEn), color: p.brandColor, image: mainImage(p) })), ...listed.map(({ slug, name, color, image }) => ({ slug, name, color, image }))];
        const visible = shown(products);
        return {
          id: c.id, slug: c.slug, name: L(c.nameAr, c.nameEn), blurb: L(c.blurbAr, c.blurbEn), intro: L(c.introAr, c.introEn),
          image: c.image, color: c.color, seoTitle: L(c.seoTitleAr, c.seoTitleEn), seoDesc: L(c.seoDescAr, c.seoDescEn), count: visible.length,
          showcase: visible.slice(0, 3),
        };
      });
    }),
  "categories",
);

export const getTasteGroups = cached(
  () =>
    safe("tastes", [] as TasteDTO[], async () =>
      (await db.tasteGroup.findMany({ orderBy: { sortOrder: "asc" } })).map((t) => ({ slug: t.slug, name: L(t.nameAr, t.nameEn) })),
    ),
  "tastes",
);

export const getProducts = cached(
  () =>
    safe("products", [] as ProductCardDTO[], async () => {
      const rows = await db.product.findMany({
        where: { active: true, category: { active: true } },
        include: productInclude,
        orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }],
      });
      const cards = rows.map(mapCard);
      const lines = await db.category.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } });
      return lines.flatMap((c) => {
        const own = cards.filter((p) => p.line === c.slug);
        return shown([...own, ...listProducts({ slug: c.slug, name: L(c.nameAr, c.nameEn) }, new Set(own.map((p) => p.slug)))]);
      });
    }),
  "products",
);

export const getProduct = cached(
  (line: string, slug: string) =>
    safe("product", null as ProductDTO | null, async () => {
      const p = await db.product.findFirst({
        where: { slug, active: true, category: { slug: line, active: true } },
        include: {
          ...productInclude,
          pairsWith: { where: { active: true }, include: productInclude, orderBy: { sortOrder: "asc" } },
          ingredients: { include: { recipe: { include: recipeProducts } } },
        },
      });
      // The same flavour in the other lines, including products that so far exist only on the price list.
      const listed = async () =>
        (await db.category.findMany({ where: { active: true }, include: { products: { select: { slug: true } } } }))
          .flatMap((c) => listProducts({ slug: c.slug, name: L(c.nameAr, c.nameEn) }, new Set(c.products.map((x) => x.slug))));
      const extra = (await listed()).filter((x) => x.slug === slug);
      if (!p) {
        const own = extra.find((x) => x.line === line);
        if (!own?.image) return null;
        const recipes = listRecipes(await getProducts(), await hiddenRecipes(), { line, slug });
        const pairs = await db.product.findMany({ where: { slug, active: true, category: { active: true, slug: { not: line } } }, include: productInclude });
        return { ...own, recipes, pairsWith: shown([...pairs.map(mapCard), ...extra.filter((x) => x.line !== line)]) };
      }
      if (!mainImage(p)) return null;
      const recipes = new Map<string, RecipeCardDTO>();
      for (const ing of p.ingredients) if (ing.recipe.published && !fromList(ing.recipe.slug) && !needsHidden(ing.recipe.ingredients)) recipes.set(ing.recipe.id, mapRecipeCard(ing.recipe));
      for (const r of listRecipes(await getProducts(), await hiddenRecipes(), { line, slug })) recipes.set(r.id, r);
      return {
        ...mapCard(p),
        description: L(p.descriptionAr, p.descriptionEn),
        bestUsedIn: L(p.bestUsedInAr, p.bestUsedInEn),
        amazonUrl: p.amazonUrl,
        seoTitle: L(p.seoTitleAr, p.seoTitleEn),
        seoDesc: L(p.seoDescAr, p.seoDescEn),
        images: mapImages(p),
        pairsWith: shown([...p.pairsWith.map(mapCard), ...extra]),
        recipes: [...recipes.values()],
        updatedAt: p.updatedAt.toISOString(),
      };
    }),
  "product",
);

export const getRecipes = cached(
  () =>
    safe("recipes", [] as RecipeCardDTO[], async () => {
      const own = (await db.recipe.findMany({
        where: { published: true },
        orderBy: { createdAt: "desc" },
        include: recipeProducts,
      })).filter((r) => !needsHidden(r.ingredients)).map(mapRecipeCard);
      const listed = new Map(listRecipes(await getProducts(), await hiddenRecipes()).map(({ steps: _s, notes: _n, ingredients: _i, ...card }) => [card.slug, card]));
      // A recipe that is in both keeps its place among the database's, in the list's wording.
      const first = own.map((r) => listed.get(r.slug) ?? r);
      for (const r of own) listed.delete(r.slug);
      return [...first, ...listed.values()].sort((a, b) => pictured(b) - pictured(a));
    }),
  "recipes",
);

export const getRecipe = cached(
  (slug: string) =>
    safe("recipe", null as RecipeDTO | null, async () => {
      if (fromList(slug)) return listRecipes(await getProducts(), await hiddenRecipes()).find((x) => x.slug === slug) ?? null;
      const r = await db.recipe.findFirst({
        where: { slug, published: true },
        include: { ingredients: { orderBy: { sortOrder: "asc" }, include: { product: { include: productInclude } } } },
      });
      if (!r || needsHidden(r.ingredients)) return null;
      return {
        ...mapRecipeCard(r),
        steps: L(r.stepsAr, r.stepsEn),
        notes: L(r.notesAr, r.notesEn),
        ingredients: r.ingredients.filter((i) => !hiddenProduct(i.product)).map((i) => ({
          text: L(i.textAr, i.textEn),
          product: i.product && i.product.active && i.product.category.active ? mapCard(i.product) : null,
        })),
      };
    }),
  "recipe",
);

export type HomeData = Awaited<ReturnType<typeof loadHome>>;
async function loadHome() {
  const [sections, slides, valueCards, bundleTiers, videos, socialImages, reviews] = await Promise.all([
    db.homeSection.findMany({ orderBy: { sortOrder: "asc" } }),
    db.heroSlide.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    db.valueCard.findMany({ orderBy: { sortOrder: "asc" } }),
    db.bundleTier.findMany({ orderBy: { minItems: "asc" } }),
    db.video.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    db.socialImage.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    db.review.findMany({ where: { approved: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] }),
  ]);
  return {
    sections: sections.map((s) => ({ key: s.key, enabled: s.enabled })),
    slides: slides.map((s) => ({
      id: s.id, image: s.image, title: L(s.titleAr, s.titleEn), subtitle: L(s.subtitleAr, s.subtitleEn),
      buttonText: L(s.buttonTextAr, s.buttonTextEn), buttonHref: s.buttonHref, animated: s.animated, bgColor: s.bgColor,
    })),
    valueCards: valueCards.map((v) => ({ id: v.id, icon: v.icon, title: L(v.titleAr, v.titleEn), text: L(v.textAr, v.textEn) })),
    bundleTiers: bundleTiers.map((b) => ({ id: b.id, minItems: b.minItems, percentOff: b.percentOff, label: L(b.labelAr, b.labelEn) })),
    videos: videos.map((v) => ({ id: v.id, title: L(v.titleAr, v.titleEn), url: v.url, poster: v.poster })),
    socialImages: socialImages.map((s) => ({ id: s.id, url: s.url, link: s.link, alt: s.alt })),
    reviews: reviews.map((r) => ({ id: r.id, name: r.name, subtitle: r.subtitle, text: r.text, locale: r.locale, rating: r.rating, photo: r.photo })),
  };
}
const emptyHome: HomeData = { sections: [], slides: [], valueCards: [], bundleTiers: [], videos: [], socialImages: [], reviews: [] };
export const getHomeData = cached(() => safe("home", emptyHome, loadHome), "home");

/** The alcohol question, until the first production deployment adds it to the database (loadRecipes in seed.ts). */
const newFaq = (have: { q: Localized }[]) =>
  process.env.VERCEL_ENV === "production" ? [] : faq.slice(-1).filter((f) => !have.some((x) => x.q.ar === f.questionAr)).map((f) => ({ id: "new-faq", q: L(f.questionAr, f.questionEn), a: L(f.answerAr, f.answerEn) }));

export const getFaq = cached(
  () =>
    safe("faq", [] as { id: string; q: Localized; a: Localized }[], async () => {
      const items = (await db.faqItem.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } })).map((f) => ({ id: f.id, q: L(f.questionAr, f.questionEn), a: L(f.answerAr, f.answerEn) }));
      return [...items, ...newFaq(items)];
    }),
  "faq",
);

export const getPage = cached(
  (slug: string) =>
    safe("page", null as null | { slug: string; title: Localized; body: Localized; isDraft: boolean; seoDesc: Localized; updatedAt: string }, async () => {
      const p = await db.page.findUnique({ where: { slug } });
      return p ? { slug: p.slug, title: L(p.titleAr, p.titleEn), body: L(p.bodyAr, p.bodyEn), isDraft: p.isDraft, seoDesc: L(p.seoDescAr, p.seoDescEn), updatedAt: p.updatedAt.toISOString() } : null;
    }),
  "page",
);

/** Home section keys in default order (admin can toggle & reorder). */
export const HOME_SECTIONS = [
  "hero", "story", "uses", "lines", "bestSellers", "kit", "why", "video", "recipes", "wholesale", "reviews", "social",
] as const;
export type HomeSectionKey = (typeof HOME_SECTIONS)[number];

export const getPublishedPageSlugs = cached(
  () => safe("pageSlugs", [] as string[], async () => (await db.page.findMany({ where: { isDraft: false }, select: { slug: true } })).map((p) => p.slug)),
  "pageSlugs",
);
