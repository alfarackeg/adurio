import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getRecipes, getTasteGroups, type RecipeCardDTO } from "@/lib/catalog";
import { L } from "@/lib/format";
import { USES } from "@/lib/uses";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PageHero } from "@/components/luxe/PageHero";
import { RecipeFilters } from "@/components/recipe/RecipeFilters";
import { recipeCardData } from "@/components/recipe/RecipeCard";

export async function generateMetadata({ params }: PageProps<"/[locale]/recipes">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "recipes" });
  return { title: t("title"), description: t("subtitle"), alternates: { canonical: `/${locale}/recipes`, languages: { "ar-EG": "/ar/recipes", en: "/en/recipes", "x-default": "/ar/recipes" } } };
}

/** Coffee, soda, shake, dessert… in turn, so the first screens show what the products can do and not one kind only. */
function mixed(recipes: RecipeCardDTO[]) {
  const kinds = new Map<string, RecipeCardDTO[]>();
  for (const r of recipes) kinds.set(r.uses[0] ?? "", [...(kinds.get(r.uses[0] ?? "") ?? []), r]);
  const rows = [...kinds.values()];
  return Array.from({ length: Math.max(0, ...rows.map((k) => k.length)) }, (_, i) => rows.flatMap((k) => k.slice(i, i + 1))).flat();
}

export default async function RecipesPage({ params }: PageProps<"/[locale]/recipes">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, recipes, tastes] = await Promise.all([getTranslations(), getRecipes(), getTasteGroups()]);
  const options = (list: { slug: string; name: { ar: string; en: string } }[], key: "uses" | "tastes") =>
    list.filter((o) => recipes.some((r) => r[key].includes(o.slug))).map((o) => ({ slug: o.slug, name: L(o.name, locale) }));
  return (
    <>
      <PageHero crumbs={<Breadcrumbs items={[{ label: t("common.home"), href: "/" }, { label: t("recipes.title") }]} />}
        eyebrow={t("eyebrow.recipes")} title={t("recipes.title")} subtitle={t("recipes.subtitle")} ghost={locale === "ar" ? "Adurio" : "Recipes"} />
      <div className="container-page py-14">
        {recipes.length ? <RecipeFilters uses={options(USES, "uses")} tastes={options(tastes, "tastes")} recipes={mixed(recipes).map((r) => ({ uses: r.uses, tastes: r.tastes, card: recipeCardData(r, locale, t) }))} /> : <p className="text-ink-muted">{t("recipes.empty")}</p>}
      </div>
    </>
  );
}
