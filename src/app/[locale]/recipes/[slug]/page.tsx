import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getRecipe, getRecipes } from "@/lib/catalog";
import { siteUrl } from "@/config/site";
import { L } from "@/lib/format";
import { renderMarkdown } from "@/lib/markdown";
import { Link } from "@/i18n/navigation";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { RecipeCard } from "@/components/recipe/RecipeCard";
import { AddAllButton } from "@/components/recipe/AddAllButton";
import { JsonLd, breadcrumbLd } from "@/components/seo/JsonLd";
import { CupIcon, DropIcon } from "@/components/ui/icons";

export async function generateMetadata({ params }: PageProps<"/[locale]/recipes/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const r = await getRecipe(slug);
  if (!r) return {};
  return {
    title: L(r.title, locale),
    description: L(r.summary, locale) || undefined,
    alternates: { canonical: `/${locale}/recipes/${slug}`, languages: { "ar-EG": `/ar/recipes/${slug}`, en: `/en/recipes/${slug}`, "x-default": `/ar/recipes/${slug}` } },
    openGraph: r.image ? { images: [{ url: r.image }] } : undefined,
  };
}

export default async function RecipePage({ params }: PageProps<"/[locale]/recipes/[slug]">) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const [r, t, all] = await Promise.all([getRecipe(slug), getTranslations(), getRecipes()]);
  if (!r) notFound();
  const title = L(r.title, locale);
  const steps = L(r.steps, locale).split("\n").map((s) => s.replace(/^\s*\d+[.)-]\s*/, "").trim()).filter(Boolean);
  const notes = L(r.notes, locale);
  const base = siteUrl();
  const url = `${base}/${locale}/recipes/${slug}`;
  const products = r.ingredients.flatMap((i) => (i.product ? [i.product] : []));
  const unique = products.filter((p, k) => products.findIndex((x) => x.id === p.id) === k);
  const more = all.filter((x) => x.id !== r.id).slice(0, 3);

  const ld = {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: title,
    url,
    ...(L(r.summary, locale) ? { description: L(r.summary, locale) } : {}),
    ...(r.image ? { image: [r.image.startsWith("http") ? r.image : `${base}${r.image}`] } : {}),
    ...(r.prepMinutes ? { prepTime: `PT${r.prepMinutes}M`, totalTime: `PT${r.prepMinutes}M` } : {}),
    ...(r.servings ? { recipeYield: String(r.servings) } : {}),
    recipeCategory: r.kind === "DESSERT" ? t("recipes.desserts") : t("recipes.drinks"),
    recipeIngredient: r.ingredients.map((i) => L(i.text, locale)).filter(Boolean),
    recipeInstructions: steps.map((s) => ({ "@type": "HowToStep", text: s })),
  };

  return (
    <article className="container-page py-8" data-track-recipe={r.id}>
      <Breadcrumbs items={[{ label: t("common.home"), href: "/" }, { label: t("recipes.title"), href: "/recipes" }, { label: title }]} />
      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-[linear-gradient(135deg,var(--color-secondary-soft),var(--color-accent-soft))]">
          {r.image ? <Image src={r.image} alt={title} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" /> : <CupIcon className="absolute inset-0 m-auto size-24 text-secondary/50" />}
        </div>
        <div>
          <p className="text-sm font-semibold text-secondary">{t(r.kind === "DESSERT" ? "recipes.desserts" : "recipes.drinks")}</p>
          <h1 className="mt-1 text-4xl font-black leading-tight">{title}</h1>
          {L(r.summary, locale) && <p className="mt-3 text-lg text-ink-muted">{L(r.summary, locale)}</p>}
          {(r.prepMinutes || r.servings) && (
            <p className="mt-4 flex gap-4 text-sm font-semibold">
              {r.prepMinutes && <span>⏱ {t("common.prepMinutes", { n: r.prepMinutes })}</span>}
              {r.servings && <span>🥤 {t("common.servings", { n: r.servings })}</span>}
            </p>
          )}
          <h2 className="mt-8 text-xl font-black">{t("recipes.ingredients")}</h2>
          <ul className="mt-3 space-y-2">
            {r.ingredients.map((i, k) => (
              <li key={k} className="flex items-start gap-3">
                <DropIcon className="mt-1 size-4 shrink-0" style={{ color: i.product?.color ?? "var(--color-primary)", fill: i.product?.color ?? "var(--color-primary)" }} />
                {i.product ? <Link href={`/products/${i.product.line}/${i.product.slug}`} className="font-semibold text-primary hover:underline">{L(i.text, locale)}</Link> : <span>{L(i.text, locale)}</span>}
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <AddAllButton items={unique.map((p) => {
              const v = p.variants.length === 1 ? p.variants[0] : undefined;
              return { productId: p.id, variantId: v?.id, slug: p.slug, line: p.line, name: p.name, size: v && (v.label.ar || v.label.en) ? v.label : undefined, price: v?.price ?? null, image: p.image?.url };
            })} />
          </div>
        </div>
      </div>
      {steps.length > 0 && (
        <section className="mt-12 max-w-3xl">
          <h2 className="text-2xl font-black">{t("recipes.steps")}</h2>
          <ol className="mt-4 space-y-4">
            {steps.map((s, k) => (
              <li key={k} className="flex gap-4">
                <span className="grid size-8 shrink-0 place-items-center rounded-pill bg-primary font-bold text-on-primary">{k + 1}</span>
                <p className="pt-1 leading-relaxed">{s}</p>
              </li>
            ))}
          </ol>
        </section>
      )}
      {notes && (
        <section className="mt-10 max-w-3xl rounded-card bg-accent-soft p-6">
          <h2 className="text-lg font-black">{t("recipes.notes")}</h2>
          <div className="prose-adurio mt-2" dangerouslySetInnerHTML={{ __html: renderMarkdown(notes) }} />
        </section>
      )}
      {more.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-2xl font-black">{t("recipes.more")}</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{more.map((x) => <RecipeCard key={x.id} r={x} />)}</div>
        </section>
      )}
      <JsonLd data={ld} />
      <JsonLd data={breadcrumbLd([{ name: t("common.home"), url: `${base}/${locale}` }, { name: t("recipes.title"), url: `${base}/${locale}/recipes` }, { name: title, url }])} />
    </article>
  );
}
