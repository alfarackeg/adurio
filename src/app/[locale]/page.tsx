import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { getCategories, getHomeData, getProducts, getRecipes, HOME_SECTIONS, type HomeSectionKey } from "@/lib/catalog";
import { getSiteSettings } from "@/lib/settings";
import { L } from "@/lib/format";
import { LuxHero, type HeroScene } from "@/components/luxe/LuxHero";
import { fruitsFor } from "@/components/luxe/Fruit";
import { Story } from "@/components/luxe/Story";
import { Showcase, type ShowcaseItem } from "@/components/luxe/Showcase";
import {
  BestSellersSection, KitSection, LinesSection, MarqueeSection, NewsletterSection, RecipesSection, ReviewsSection,
  SocialSection, VideoSection, WholesaleSection, WhySection,
} from "@/components/home/sections";

/** Hero product line-ups ("line/slug"; centre first). Products without a photo are skipped. */
const HERO_SETS: Record<string, string[]> = {
  default: ["syrups/strawberry", "pure-sauces/kiwi", "frappe-mix/coffee"],
  "/products": ["syrups/strawberry", "pure-sauces/kiwi", "frappe-mix/coffee"],
  "/recipes": ["syrups/white-mint", "pure-sauces/mango", "pure-sauces/passion-fruit"],
  "/products/toppings": ["toppings/chocolate", "toppings/caramel", "toppings/cinnamon-biscuit"],
};

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [home, categories, products, recipes, settings, t] = await Promise.all([
    getHomeData(), getCategories(), getProducts(), getRecipes(), getSiteSettings(), getTranslations(),
  ]);
  const text = settings.homeText;

  // Each admin slide becomes a hero scene, lit in the colour of its centre product (photos chosen to match the slide's link).
  const withPhoto = (key: string) => {
    const [line, slug] = key.split("/");
    const p = products.find((x) => x.line === line && x.slug === slug);
    return p?.image?.width && p.image.height ? p : null;
  };
  const sceneProducts = (href: string) => {
    const line = href.match(/^\/products\/([\w-]+)$/)?.[1];
    const keys = HERO_SETS[href] ?? (line ? products.filter((p) => p.line === line).map((p) => `${line}/${p.slug}`) : HERO_SETS.default);
    return keys.map(withPhoto).filter((x): x is NonNullable<typeof x> => !!x).slice(0, 3);
  };
  const toScene = (id: string, title: string, subtitle: string, buttonText: string, buttonHref: string): HeroScene => {
    const ps = sceneProducts(buttonHref);
    const lead = ps[0];
    return {
      id, title, subtitle, buttonText, buttonHref,
      color: lead?.color || "#EB5435",
      flavour: lead ? L(lead.name, locale) : L(settings.brand.name, locale),
      photos: ps.map((p) => ({ url: p.image!.url, width: p.image!.width!, height: p.image!.height! })),
      fruits: lead ? fruitsFor(lead.slug, lead.line) : fruitsFor(""),
    };
  };
  const scenes: HeroScene[] = home.slides.length
    ? home.slides.map((s) => toScene(s.id, L(s.title, locale), L(s.subtitle, locale), L(s.buttonText, locale), s.buttonHref))
    : [toScene("default", L(settings.brand.tagline, locale), t("home.heroSubtitle"), t("common.browseProducts"), "/products")];

  // Flavour showcase: every product with a cut-out photo, one per flavour and line.
  const showcaseItems: ShowcaseItem[] = products
    .filter((p) => p.image?.width && p.image.height)
    .map((p) => ({
      id: p.id, href: `/products/${p.line}/${p.slug}`, name: L(p.name, locale), lineName: L(p.lineName, locale), color: p.color,
      image: { url: p.image!.url, width: p.image!.width!, height: p.image!.height! }, fruits: fruitsFor(p.slug, p.line),
    }));

  const render: Record<HomeSectionKey, () => ReactNode> = {
    hero: () => (
      <LuxHero
        scenes={scenes}
        since={L(settings.brand.since, locale)}
        rtl={locale === "ar"}
        secondary={{ label: t("common.wholesaleCta"), href: "/wholesale" }}
        labels={{ prev: t("home.prev"), next: t("home.next"), slide: t.raw("home.slide") as string }}
      />
    ),
    story: () => (
      <Story
        eyebrow={L(settings.brand.since, locale)}
        title={L(text.storyTitle, locale)}
        text={L(text.storyText, locale)}
        stats={[
          { value: 1882, label: t("home.statSince"), plain: true },
          { value: products.length, label: t("home.statFlavours") },
          { value: categories.length, label: t("home.statLines") },
        ]}
      />
    ),
    showcase: () => showcaseItems.length > 1 && (
      <Showcase title={L(text.showcaseTitle, locale)} subtitle={L(text.showcaseSubtitle, locale)} items={showcaseItems} cta={t("home.showcaseCta")} rtl={locale === "ar"} />
    ),
    lines: () => <LinesSection categories={categories} text={text} />,
    marquee: () => <MarqueeSection products={products} />,
    bestSellers: () => <BestSellersSection products={products} text={text} />,
    kit: () => <KitSection tiers={home.bundleTiers} text={text} />,
    why: () => <WhySection cards={home.valueCards} text={text} />,
    video: () => <VideoSection videos={home.videos} text={text} />,
    recipes: () => <RecipesSection recipes={recipes} text={text} />,
    wholesale: () => <WholesaleSection text={text} />,
    reviews: () => <ReviewsSection reviews={home.reviews} text={text} />,
    social: () => <SocialSection images={home.socialImages} text={text} instagram={settings.social.instagram} />,
    newsletter: () => <NewsletterSection text={text} />,
  };

  // Order and visibility come from the admin (Homepage → Sections); unknown sections fall back to the default order.
  const saved = new Map(home.sections.map((s, i) => [s.key, { enabled: s.enabled, i }]));
  // Sections never saved in the admin (new ones) slot in right after the section they follow in the default order.
  const rank = (k: HomeSectionKey): number => {
    const s = saved.get(k);
    if (s) return s.i;
    const at = HOME_SECTIONS.indexOf(k);
    return at === 0 ? -1 : rank(HOME_SECTIONS[at - 1]) + 0.01 * (at + 1);
  };
  const keys = [...HOME_SECTIONS].filter((k) => saved.get(k)?.enabled ?? true).sort((a, b) => rank(a) - rank(b));

  return <>{keys.map((k) => <div key={k} data-section={k}>{render[k]()}</div>)}</>;
}
