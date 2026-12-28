import { getLocale, getTranslations } from "next-intl/server";
import type { RecipeCardDTO } from "@/lib/catalog";
import { L } from "@/lib/format";
import { mixedFruits } from "@/components/luxe/Fruit";
import { RecipeCardView, type RecipeCardData } from "./RecipeCardView";

type Translate = Awaited<ReturnType<typeof getTranslations<never>>>;

export function recipeCardData(r: RecipeCardDTO, locale: string, t: Translate): RecipeCardData {
  const shots = !r.products[0]?.image ? [] : r.products.flatMap(({ image: p }) => (p?.width && p.height ? [{ url: p.url, ratio: Math.round((p.width / p.height) * 1000) / 1000 }] : [])).slice(0, 2);
  const color = r.products[0]?.color ?? "#EB5435";
  return {
    slug: r.slug, title: L(r.title, locale), summary: L(r.summary, locale), image: r.image, shots,
    kind: t(r.kind === "DESSERT" ? "recipes.desserts" : "recipes.drinks"),
    meta: [r.prepMinutes && t("common.prepMinutes", { n: r.prepMinutes }), r.servings && t("common.servings", { n: r.servings })].filter(Boolean).join(" · "),
    colors: [color, r.products[1]?.color ?? color],
    fruits: mixedFruits(r.products.slice(0, 2).map((p) => p.slug), r.slug).slice(0, shots.length ? 3 : 4),
  };
}

export async function RecipeCard({ r }: { r: RecipeCardDTO }) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations()]);
  return <RecipeCardView r={recipeCardData(r, locale, t)} />;
}
