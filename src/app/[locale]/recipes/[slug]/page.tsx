import type { Metadata } from "next";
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
import { RecipeStage } from "@/components/recipe/RecipeStage";
import { fruitsFor } from "@/components/luxe/Fruit";
import { Reveal } from "@/components/ui/Reveal";
import { ClockIcon, CupIcon } from "@/components/ui/icons";

export async function generateStaticParams() {
  return (await getRecipes()).map((r) => ({ slug: r.slug }));
}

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

  // Without a photo of the main product, a side product would look like the main one.
  const shots = !unique[0]?.image ? [] : unique.flatMap((p) => (p.image?.kind === "CUTOUT" && p.image.width && p.image.height ? [{ url: p.image.url, width: p.image.width, height: p.image.height }] : []));
  const colors = unique.map((p) => p.color);
  const words = title.split(/\s+/).filter(Boolean);

  return (
    <article data-track-recipe={r.id}>
      <section className="relative isolate -mt-[var(--header-h)] overflow-hidden pt-[var(--header-h)]">
        <div aria-hidden className="absolute inset-0 -z-20" style={{ background: `radial-gradient(55% 70% at 25% 45%, color-mix(in oklab, ${colors[0] ?? "#EB5435"} 30%, transparent), transparent 70%)` }} />
        <div className="container-page pt-8 pb-16">
          <Breadcrumbs items={[{ label: t("common.home"), href: "/" }, { label: t("recipes.title"), href: "/recipes" }, { label: title }]} />
          <div className="mt-8 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <Reveal y={40}>
              <RecipeStage image={r.image} title={title} shots={shots} colors={colors} fruits={fruitsFor(r.slug)} />
            </Reveal>
            <div>
              <Reveal>
                <p className="eyebrow flex items-center gap-4"><span className="h-px w-10 bg-gold/70" />{t(r.kind === "DESSERT" ? "recipes.desserts" : "recipes.drinks")}</p>
                <h1 className="mt-4 text-[clamp(2.6rem,5.5vw,5rem)] leading-[1.04] text-balance">
                  {words.map((w, k) => <span key={k} className={`[&:not(:last-child)]:me-[0.24em] ${k === words.length - 1 && words.length > 1 ? "gold-text italic" : ""}`}>{w}</span>)}
                </h1>
                {L(r.summary, locale) && <p className="mt-4 max-w-xl text-lg text-ink-muted">{L(r.summary, locale)}</p>}
                {(r.prepMinutes || r.servings) && (
                  <ul className="mt-6 flex flex-wrap gap-3">
                    {r.prepMinutes && <li className="rounded-pill border border-gold/30 bg-gold/5 inline-flex items-center gap-2 px-4 py-1.5 text-sm font-semibold text-gold-soft"><ClockIcon className="size-4 text-gold" />{t("common.prepMinutes", { n: r.prepMinutes })}</li>}
                    {r.servings && <li className="rounded-pill border border-gold/30 bg-gold/5 inline-flex items-center gap-2 px-4 py-1.5 text-sm font-semibold text-gold-soft"><CupIcon className="size-4 text-gold" />{t("common.servings", { n: r.servings })}</li>}
                  </ul>
                )}
              </Reveal>
              <Reveal delay={0.12} className="glass mt-8 rounded-[1.6rem] p-6 sm:p-7">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="text-3xl">{t("recipes.ingredients")}</h2>
                  <span className="eyebrow">{t("eyebrow.ingredientsCount", { count: r.ingredients.length })}</span>
                </div>
                <ul className="mt-5 divide-y divide-white/[0.06]">
                  {r.ingredients.map((i, k) => (
                    <li key={k} className="flex items-center gap-4 py-3">
                      <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: i.product?.color ?? "var(--color-gold)", boxShadow: `0 0 14px 2px ${i.product?.color ?? "rgb(212 163 90)"}` }} />
                      {i.product ? (
                        <Link href={`/products/${i.product.line}/${i.product.slug}`} className="font-semibold text-gold-soft transition hover:text-gold">{L(i.text, locale)}</Link>
                      ) : <span>{L(i.text, locale)}</span>}
                    </li>
                  ))}
                </ul>
                <div className="mt-6">
                  <AddAllButton items={unique.map((p) => {
                    const v = p.variants[0];
                    return { productId: p.id, variantId: v?.id, slug: p.slug, line: p.line, name: p.name, size: v && (v.label.ar || v.label.en) ? v.label : undefined, price: v?.price ?? null, image: p.image?.url };
                  })} />
                </div>
              </Reveal>
            </div>
          </div>
        </div>
        <div className="hairline absolute inset-x-0 bottom-0" />
      </section>

      <div className="container-page pb-8">
        {steps.length > 0 && (
          <section className="mt-20 grid gap-10 lg:grid-cols-[18rem_1fr]">
            <Reveal><h2 className="text-5xl">{t("recipes.steps")}</h2></Reveal>
            <ol className="relative max-w-3xl space-y-2 before:absolute before:inset-y-6 before:start-[1.6rem] before:w-px before:bg-gradient-to-b before:from-gold/60 before:via-gold/20 before:to-transparent">
              {steps.map((s, k) => (
                <li key={k}>
                  <Reveal delay={k * 0.06} className="relative flex items-start gap-6 rounded-[1.2rem] p-2 transition hover:bg-white/[0.02]">
                    <span className="relative grid size-11 shrink-0 place-items-center rounded-full border border-gold/50 bg-[#120C08] font-display text-xl font-bold text-gold shadow-[0_0_24px_-6px_rgb(212_163_90/.6)]">{k + 1}</span>
                    <p className="pt-2 text-lg leading-relaxed">{s}</p>
                  </Reveal>
                </li>
              ))}
            </ol>
          </section>
        )}
        {notes && (
          <Reveal className="glass mt-16 max-w-3xl rounded-[1.6rem] p-7 lg:ms-[20.5rem]">
            <h2 className="eyebrow">{t("recipes.notes")}</h2>
            <div className="prose-adurio mt-3 text-ink-muted" dangerouslySetInnerHTML={{ __html: renderMarkdown(notes) }} />
          </Reveal>
        )}
        {more.length > 0 && (
          <section className="mt-24">
            <div className="mb-8 flex items-center gap-6">
              <h2 className="shrink-0 text-4xl sm:text-5xl">{t("recipes.more")}</h2>
              <span className="hairline flex-1" />
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{more.map((x) => <RecipeCard key={x.id} r={x} />)}</div>
          </section>
        )}
      </div>
      <JsonLd data={ld} />
      <JsonLd data={breadcrumbLd([{ name: t("common.home"), url: `${base}/${locale}` }, { name: t("recipes.title"), url: `${base}/${locale}/recipes` }, { name: title, url }])} />
    </article>
  );
}
