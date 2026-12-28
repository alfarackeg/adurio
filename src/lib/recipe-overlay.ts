import "server-only";
import type { Localized } from "@/config/site";
import { MORE_RECIPES } from "../../prisma/recipe-list";
import type { ProductCardDTO, RecipeDTO } from "./catalog";
import { usesOf } from "./uses";

/** Production reads recipes from the database, where the seed loads the new ones once. Everywhere else they are laid over what the database holds. */
const ON = process.env.VERCEL_ENV !== "production";

const L = (ar: string, en: string): Localized => ({ ar, en });

/** New recipes that are not in the database yet. `have` holds the slugs it already has; `using` keeps only recipes made with that product, those it leads first. */
export function listRecipes(products: ProductCardDTO[], have: Set<string>, using?: { line: string; slug: string }): RecipeDTO[] {
  if (!ON) return [];
  const byKey = new Map(products.map((p) => [`${p.line}/${p.slug}`, p]));
  const place = (r: (typeof MORE_RECIPES)[number]) => r.ingredients.findIndex((i) => i.line === using?.line && i.product === using?.slug);
  const list = MORE_RECIPES.filter((r) => !have.has(r.slug) && (!using || place(r) >= 0));
  if (using) list.sort((a, b) => place(a) - place(b));
  return list.map((r) => {
    const ingredients = r.ingredients.map((i) => ({ text: L(i.ar, i.en), product: byKey.get(`${i.line}/${i.product}`) ?? null }));
    const ours = ingredients.flatMap((i) => (i.product ? [i.product] : []));
    return {
      id: `list-${r.slug}`, slug: r.slug, kind: r.kind, title: L(r.titleAr, r.titleEn), summary: L(r.summaryAr, r.summaryEn), image: null,
      prepMinutes: r.prepMinutes, servings: r.servings, updatedAt: "2026-12-28T00:00:00.000Z",
      uses: usesOf(r.titleEn, r.titleAr), tastes: ours[0]?.tastes ?? [],
      products: ours.map((p) => ({ name: p.name, color: p.color, image: p.image })),
      steps: L(r.stepsAr, r.stepsEn), notes: L("", ""), ingredients,
    };
  });
}
