import "server-only";
import type { Localized } from "@/config/site";
import { MORE_RECIPES } from "../../prisma/recipe-list";
import type { ProductCardDTO, RecipeDTO } from "./catalog";
import { usesOf } from "./uses";

/** Production reads recipes from the database, where the seed loads the new ones once. Everywhere else they are laid over what the database holds. */
const ON = process.env.VERCEL_ENV !== "production";

const L = (ar: string, en: string): Localized => ({ ar, en });

/** Recipes shown from the list and not from the database, which still holds the first wording and amounts of a few of them. */
export const fromList = (slug: string) => ON && SLUGS.has(slug);
const SLUGS = new Set(MORE_RECIPES.map((r) => r.slug));

/** The recipes of the list. `hidden` holds the slugs unpublished in the admin; `using` keeps only recipes made with that product, those it leads first. */
export function listRecipes(products: ProductCardDTO[], hidden: Set<string>, using?: { line: string; slug: string }): RecipeDTO[] {
  if (!ON) return [];
  const byKey = new Map(products.map((p) => [`${p.line}/${p.slug}`, p]));
  const place = (r: (typeof MORE_RECIPES)[number]) => r.ingredients.findIndex((i) => i.line === using?.line && i.product === using?.slug);
  const list = MORE_RECIPES.filter((r) => !hidden.has(r.slug) && (!using || place(r) >= 0));
  if (using) list.sort((a, b) => place(a) - place(b));
  return list.map((r) => {
    const ingredients = r.ingredients.map((i) => ({ text: L(i.ar, i.en), product: byKey.get(`${i.line}/${i.product}`) ?? null }));
    const ours = ingredients.flatMap((i) => (i.product ? [i.product] : []));
    return {
      id: `list-${r.slug}`, slug: r.slug, kind: r.kind, title: L(r.titleAr, r.titleEn), summary: L(r.summaryAr, r.summaryEn), image: null,
      prepMinutes: r.prepMinutes, servings: r.servings, updatedAt: "2026-12-28T00:00:00.000Z",
      uses: usesOf(r.titleEn, r.titleAr), tastes: ours[0]?.tastes ?? [],
      products: ours.map((p) => ({ id: p.id, slug: p.slug, name: p.name, color: p.color, image: p.image })),
      steps: L(r.stepsAr, r.stepsEn), notes: L("", ""), ingredients,
    };
  });
}
