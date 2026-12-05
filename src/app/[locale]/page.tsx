import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { getCategories, getHomeData, getProducts, getRecipes, HOME_SECTIONS, type HomeSectionKey } from "@/lib/catalog";
import { getSiteSettings } from "@/lib/settings";
import { L } from "@/lib/format";
import { HeroSlider, type Slide } from "@/components/home/HeroSlider";
import type { HeroPhoto } from "@/components/home/HeroVisual";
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

  // Real product cut-outs for the animated hero (centre, left, right), chosen to match where each slide's button goes.
  const photoOf = (key: string): HeroPhoto | null => {
    const [line, slug] = key.split("/");
    const img = products.find((p) => p.line === line && p.slug === slug)?.image;
    return img?.width && img.height ? { url: img.url, width: img.width, height: img.height } : null;
  };
  const heroPhotos = (href: string): HeroPhoto[] => {
    const line = href.match(/^\/products\/([\w-]+)$/)?.[1];
    const keys = HERO_SETS[href] ?? (line ? products.filter((p) => p.line === line).map((p) => `${line}/${p.slug}`) : HERO_SETS.default);
    return keys.map(photoOf).filter((x): x is HeroPhoto => !!x).slice(0, 3);
  };
  const slides: Slide[] = home.slides.length
    ? home.slides.map((s) => ({ id: s.id, image: s.image, title: L(s.title, locale), subtitle: L(s.subtitle, locale), buttonText: L(s.buttonText, locale), buttonHref: s.buttonHref, animated: s.animated, bgColor: s.bgColor, photos: heroPhotos(s.buttonHref) }))
    : [{ id: "default", image: null, title: L(settings.brand.tagline, locale), subtitle: t("home.heroSubtitle"), buttonText: t("common.browseProducts"), buttonHref: "/products", animated: true, bgColor: "", photos: heroPhotos("/products") }];

  const render: Record<HomeSectionKey, () => ReactNode> = {
    hero: () => <HeroSlider slides={slides} rtl={locale === "ar"} secondary={{ label: t("common.wholesaleCta"), href: "/wholesale" }} />,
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
  const keys = [...HOME_SECTIONS]
    .filter((k) => saved.get(k)?.enabled ?? true)
    .sort((a, b) => (saved.get(a)?.i ?? HOME_SECTIONS.indexOf(a) + 100) - (saved.get(b)?.i ?? HOME_SECTIONS.indexOf(b) + 100));

  return <>{keys.map((k) => <div key={k} data-section={k}>{render[k]()}</div>)}</>;
}
