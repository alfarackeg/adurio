import type { Metadata } from "next";
import { clsx } from "clsx";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getRecipes } from "@/lib/catalog";
import { Link } from "@/i18n/navigation";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PageHero } from "@/components/luxe/PageHero";
import { Reveal } from "@/components/ui/Reveal";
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
  const chip = (active: boolean) => clsx("inline-flex h-10 items-center rounded-pill border px-5 text-sm font-semibold", active ? "border-gold bg-gold/15 text-gold-soft shadow-[0_0_24px_-6px_rgb(212_163_90/.6)]" : "border-white/10 bg-white/[0.03] text-ink-muted hover:border-gold/60 hover:text-ink");
  return (
    <>
      <PageHero crumbs={<Breadcrumbs items={[{ label: t("common.home"), href: "/" }, { label: t("recipes.title") }]} />}
        eyebrow={t("eyebrow.recipes")} title={t("recipes.title")} subtitle={t("recipes.subtitle")} ghost="Recipes">
        {hasBoth && (
          <nav className="flex flex-wrap gap-2">
            <Link href="/recipes" className={chip(!kind)}>{t("recipes.all")}</Link>
            <Link href="/recipes?kind=drinks" className={chip(kind === "drinks")}>{t("recipes.drinks")}</Link>
            <Link href="/recipes?kind=desserts" className={chip(kind === "desserts")}>{t("recipes.desserts")}</Link>
          </nav>
        )}
      </PageHero>
      <div className="container-page py-14">
        {list.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{list.map((r, i) => <Reveal key={r.id} delay={(i % 3) * 0.08} y={50}><RecipeCard r={r} /></Reveal>)}</div>
        ) : (
          <p className="text-ink-muted">{t("recipes.empty")}</p>
        )}
      </div>
    </>
  );
}
