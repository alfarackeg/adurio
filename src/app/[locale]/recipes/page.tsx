import type { Metadata } from "next";
import { clsx } from "clsx";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getRecipes } from "@/lib/catalog";
import { Link } from "@/i18n/navigation";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { RecipeCard } from "@/components/recipe/RecipeCard";

export async function generateMetadata({ params }: PageProps<"/[locale]/recipes">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "recipes" });
  return { title: t("title"), description: t("subtitle"), alternates: { canonical: `/${locale}/recipes`, languages: { "ar-EG": "/ar/recipes", en: "/en/recipes", "x-default": "/ar/recipes" } } };
}

export default async function RecipesPage({ params, searchParams }: PageProps<"/[locale]/recipes">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const kind = (await searchParams).kind;
  const [t, all] = await Promise.all([getTranslations(), getRecipes()]);
  const list = kind === "drinks" ? all.filter((r) => r.kind === "DRINK") : kind === "desserts" ? all.filter((r) => r.kind === "DESSERT") : all;
  const hasBoth = all.some((r) => r.kind === "DRINK") && all.some((r) => r.kind === "DESSERT");
  const chip = (active: boolean) => clsx("inline-flex h-10 items-center rounded-pill border px-5 text-sm font-semibold", active ? "border-primary bg-primary text-on-primary" : "border-line bg-surface hover:border-primary");
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: t("common.home"), href: "/" }, { label: t("recipes.title") }]} />
      <h1 className="mt-4 text-4xl font-black">{t("recipes.title")}</h1>
      <p className="mt-2 text-ink-muted">{t("recipes.subtitle")}</p>
      {hasBoth && (
        <nav className="mt-6 flex gap-2">
          <Link href="/recipes" className={chip(!kind)}>{t("recipes.all")}</Link>
          <Link href="/recipes?kind=drinks" className={chip(kind === "drinks")}>{t("recipes.drinks")}</Link>
          <Link href="/recipes?kind=desserts" className={chip(kind === "desserts")}>{t("recipes.desserts")}</Link>
        </nav>
      )}
      {list.length ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((r) => <RecipeCard key={r.id} r={r} />)}</div>
      ) : (
        <p className="mt-8 text-ink-muted">{t("recipes.empty")}</p>
      )}
    </div>
  );
}
