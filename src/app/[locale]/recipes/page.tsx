import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getRecipes } from "@/lib/catalog";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PageHero } from "@/components/luxe/PageHero";
import { RecipeFilters } from "@/components/recipe/RecipeFilters";
import { RecipeCard } from "@/components/recipe/RecipeCard";

export async function generateMetadata({ params }: PageProps<"/[locale]/recipes">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "recipes" });
  return { title: t("title"), description: t("subtitle"), alternates: { canonical: `/${locale}/recipes`, languages: { "ar-EG": "/ar/recipes", en: "/en/recipes", "x-default": "/ar/recipes" } } };
}

export default async function RecipesPage({ params }: PageProps<"/[locale]/recipes">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, recipes] = await Promise.all([getTranslations(), getRecipes()]);
  return (
    <>
      <PageHero crumbs={<Breadcrumbs items={[{ label: t("common.home"), href: "/" }, { label: t("recipes.title") }]} />}
        eyebrow={t("eyebrow.recipes")} title={t("recipes.title")} subtitle={t("recipes.subtitle")} ghost={locale === "ar" ? "Adurio" : "Recipes"} />
      <div className="container-page py-14">
        {recipes.length ? <RecipeFilters recipes={recipes.map((r) => ({ id: r.id, kind: r.kind, card: <RecipeCard r={r} /> }))} /> : <p className="text-ink-muted">{t("recipes.empty")}</p>}
      </div>
    </>
  );
}
