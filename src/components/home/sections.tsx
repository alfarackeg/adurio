import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import type { ComponentType, SVGProps } from "react";
import { Link } from "@/i18n/navigation";
import type { CategoryDTO, HomeData, ProductCardDTO, RecipeCardDTO } from "@/lib/catalog";
import type { SiteSettings } from "@/config/site";
import { L } from "@/lib/format";
import { Reveal } from "@/components/ui/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { ProductCard, ProductGrid } from "@/components/product/ProductCard";
import { RecipeCard } from "@/components/recipe/RecipeCard";
import { NewsletterForm } from "@/components/layout/NewsletterForm";
import {
  ArrowIcon, CupIcon, DropIcon, HeartIcon, InstagramIcon, LeafIcon, ListIcon, PlayIcon, SparkIcon, StarIcon, StoreIcon, TruckIcon,
} from "@/components/ui/icons";

type Text = SiteSettings["homeText"];

function SectionTitle({ title, subtitle, cta }: { title: string; subtitle?: string; cta?: { href: string; label: string } }) {
  return (
    <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
      <div>
        <h2 className="text-3xl font-black text-balance sm:text-4xl">{title}</h2>
        {subtitle && <p className="mt-2 max-w-2xl text-ink-muted">{subtitle}</p>}
      </div>
      {cta && (
        <Link href={cta.href} className="inline-flex items-center gap-2 font-semibold text-primary hover:underline">
          {cta.label}<ArrowIcon className="size-4 rtl:-scale-x-100" />
        </Link>
      )}
    </Reveal>
  );
}

// ---------- Lines ----------

export async function LinesSection({ categories, text }: { categories: CategoryDTO[]; text: Text }) {
  if (!categories.length) return null;
  const [locale, t] = await Promise.all([getLocale(), getTranslations("products")]);
  return (
    <section className="container-page mt-20">
      <SectionTitle title={L(text.linesTitle, locale)} subtitle={L(text.linesSubtitle, locale)} />
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {categories.map((c, i) => (
          <Reveal key={c.id} delay={i * 0.08}>
            <Link
              href={`/products/${c.slug}`}
              className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-card p-4 text-white shadow-card transition-transform duration-300 hover:-translate-y-1 sm:p-6"
              style={{ background: `linear-gradient(160deg, color-mix(in oklab, ${c.color} 70%, white) 0%, ${c.color} 55%, color-mix(in oklab, ${c.color} 70%, black) 100%)` }}
            >
              {c.image && (
                <>
                  <Image src={c.image} alt="" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" aria-hidden />
                </>
              )}
              {c.slug === "toppings" && !c.image && <Drip />}
              <span className="absolute end-4 top-4 grid size-10 place-items-center rounded-pill bg-white/20 backdrop-blur transition-transform group-hover:scale-110">
                <ArrowIcon className="size-5 rtl:-scale-x-100" />
              </span>
              <span className="relative text-xl font-black sm:text-2xl">{L(c.name, locale)}</span>
              {L(c.blurb, locale) && <span className="relative mt-1 line-clamp-2 text-sm text-white/85">{L(c.blurb, locale)}</span>}
              {c.count > 0 && <span className="relative mt-3 text-xs font-semibold text-white/80">{t("productsInLine", { count: c.count })}</span>}
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/** Chocolate drip along the toppings tile's top edge; extends on hover. */
function Drip() {
  return (
    <svg className="absolute inset-x-0 top-0 h-20 w-full origin-top scale-y-60 transition-transform duration-700 ease-out group-hover:scale-y-100" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden>
      <path fill="#3E2014" d="M0 0h200v14c-6 0-8 4-8 12s-3 12-7 12-7-4-7-12-3-10-8-10-8 4-8 22-4 18-8 18-8-4-8-18-3-20-9-20-8 6-8 14-4 10-7 10-6-3-6-10-4-12-10-12-9 8-9 26-4 24-8 24-8-6-8-24-4-26-10-26-8 4-8 10-3 8-6 8-6-3-6-8-4-6-8-6V0Z" />
    </svg>
  );
}

// ---------- Marquee ----------

export async function MarqueeSection({ products }: { products: ProductCardDTO[] }) {
  const locale = await getLocale();
  // One entry per flavor name (the same flavor can exist in several lines).
  const seen = new Set<string>();
  const items = products.filter((p) => (seen.has(p.name.en) ? false : (seen.add(p.name.en), true))).slice(0, 18);
  if (items.length < 4) return null;
  const rtl = locale === "ar";
  return (
    <div className="mt-20 overflow-hidden border-y border-line bg-surface py-4">
      <ul className={`flex w-max gap-10 ${rtl ? "animate-marquee-rtl" : "animate-marquee"} hover:[animation-play-state:paused]`}>
        {[...items, ...items].map((p, i) => (
          <li key={i} aria-hidden={i >= items.length || undefined}>
            <Link href={`/products/${p.line}/${p.slug}`} tabIndex={i >= items.length ? -1 : undefined} className="flex items-center gap-3 text-xl font-bold whitespace-nowrap hover:text-primary sm:text-2xl">
              <DropIcon className="size-6" style={{ color: p.color, fill: p.color }} />
              {L(p.name, locale)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------- Best sellers ----------

export async function BestSellersSection({ products, text }: { products: ProductCardDTO[]; text: Text }) {
  const featured = products.filter((p) => p.featured).slice(0, 8);
  if (!featured.length) return null;
  const [locale, t] = await Promise.all([getLocale(), getTranslations("home")]);
  return (
    <section className="container-page mt-20">
      <SectionTitle title={L(text.bestSellersTitle, locale)} cta={{ href: "/products", label: t("bestSellersCta") }} />
      <ProductGrid>{featured.map((p) => <ProductCard key={p.id} p={p} />)}</ProductGrid>
    </section>
  );
}

// ---------- Café kit ----------

export async function KitSection({ tiers, text }: { tiers: HomeData["bundleTiers"]; text: Text }) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("home")]);
  const title = L(text.kitTitle, locale);
  if (!title) return null;
  return (
    <section className="container-page mt-20">
      <Reveal>
        <div className="grid items-center gap-8 overflow-hidden rounded-lg bg-accent-soft p-8 md:grid-cols-[1.2fr_1fr] md:p-12">
          <div>
            <span className="grid size-14 place-items-center rounded-pill bg-accent text-ink"><ListIcon className="size-7" /></span>
            <h2 className="mt-5 text-3xl font-black sm:text-4xl">{title}</h2>
            {L(text.kitText, locale) && <p className="mt-3 max-w-xl leading-relaxed text-ink-muted">{L(text.kitText, locale)}</p>}
            <ButtonLink href="/products" size="lg" className="mt-6">{t("kitCta")}<ArrowIcon className="size-5 rtl:-scale-x-100" /></ButtonLink>
          </div>
          {tiers.length > 0 && (
            <ul className="grid gap-3">
              {tiers.map((tier) => (
                <li key={tier.id} className="flex items-center justify-between gap-4 rounded-card bg-surface p-4 shadow-card">
                  <span className="font-bold">{L(tier.label, locale) || t("kitTier", { min: tier.minItems })}</span>
                  {tier.percentOff > 0 && <span className="rounded-pill bg-secondary px-3 py-1 text-sm font-black text-white">{t("kitOff", { pct: tier.percentOff })}</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </Reveal>
    </section>
  );
}

// ---------- Why ----------

const ICONS: Record<string, ComponentType<SVGProps<SVGSVGElement>>> = {
  drop: DropIcon, store: StoreIcon, cup: CupIcon, spark: SparkIcon, leaf: LeafIcon, truck: TruckIcon, heart: HeartIcon, star: StarIcon,
};
const TONES = ["bg-primary-soft text-primary", "bg-secondary-soft text-secondary", "bg-accent-soft text-primary-ink", "bg-muted text-berry"];

export async function WhySection({ cards, text }: { cards: HomeData["valueCards"]; text: Text }) {
  if (!cards.length) return null;
  const locale = await getLocale();
  return (
    <section className="container-page mt-20">
      <Reveal><h2 className="text-center text-3xl font-black sm:text-4xl">{L(text.whyTitle, locale)}</h2></Reveal>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c, i) => {
          const Icon = ICONS[c.icon] ?? DropIcon;
          return (
            <Reveal key={c.id} delay={i * 0.08}>
              <div className="h-full rounded-card border border-line bg-surface p-6 transition-shadow hover:shadow-card">
                <span className={`grid size-12 place-items-center rounded-md ${TONES[i % TONES.length]}`}><Icon className="size-6" /></span>
                <h3 className="mt-4 text-lg font-bold">{L(c.title, locale)}</h3>
                {L(c.text, locale) && <p className="mt-2 leading-relaxed text-ink-muted">{L(c.text, locale)}</p>}
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

// ---------- Video ----------

function youtubeId(url: string) {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/);
  return m?.[1] ?? null;
}

export async function VideoSection({ videos, text }: { videos: HomeData["videos"]; text: Text }) {
  if (!videos.length) return null;
  const [locale, t] = await Promise.all([getLocale(), getTranslations("home")]);
  return (
    <section className="container-page mt-20">
      <SectionTitle title={L(text.videoTitle, locale)} />
      <div className={`grid gap-4 ${videos.length > 1 ? "sm:grid-cols-2 lg:grid-cols-3" : ""}`}>
        {videos.map((v) => {
          const title = L(v.title, locale);
          const yt = youtubeId(v.url);
          const isFile = /\.(mp4|webm|mov)(\?|$)/i.test(v.url) || v.url.startsWith("/uploads/") || v.url.includes("blob.vercel-storage.com");
          return (
            <figure key={v.id} className="overflow-hidden rounded-card border border-line bg-surface">
              <div className={`relative bg-ink ${videos.length > 1 ? "aspect-[9/16] max-h-[36rem]" : "aspect-video"}`}>
                {yt ? (
                  <iframe className="absolute inset-0 size-full" src={`https://www.youtube-nocookie.com/embed/${yt}`} title={title || "YouTube"} loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
                ) : isFile ? (
                  <video className="absolute inset-0 size-full object-cover" src={v.url} poster={v.poster ?? undefined} controls playsInline preload="none" />
                ) : (
                  <a href={v.url} target="_blank" rel="noopener" className="group absolute inset-0 grid place-items-center">
                    {v.poster && <Image src={v.poster} alt="" fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover opacity-80" />}
                    <span className="relative grid size-16 place-items-center rounded-pill bg-white/90 text-ink transition-transform group-hover:scale-110"><PlayIcon className="size-7" /></span>
                    <span className="sr-only">{t("watch")}</span>
                  </a>
                )}
              </div>
              {title && <figcaption className="p-3 text-sm font-semibold">{title}</figcaption>}
            </figure>
          );
        })}
      </div>
    </section>
  );
}

// ---------- Recipes ----------

export async function RecipesSection({ recipes, text }: { recipes: RecipeCardDTO[]; text: Text }) {
  if (!recipes.length) return null;
  const [locale, t] = await Promise.all([getLocale(), getTranslations("home")]);
  return (
    <section className="container-page mt-20">
      <SectionTitle title={L(text.recipesTitle, locale)} cta={{ href: "/recipes", label: t("recipesCta") }} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{recipes.slice(0, 3).map((r) => <RecipeCard key={r.id} r={r} />)}</div>
    </section>
  );
}

// ---------- Wholesale ----------

export async function WholesaleSection({ text }: { text: Text }) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("common")]);
  return (
    <section className="container-page mt-20">
      <Reveal>
        <div className="flex flex-col items-center gap-6 rounded-lg bg-secondary-soft p-8 text-center md:flex-row md:p-12 md:text-start">
          <span className="grid size-16 shrink-0 place-items-center rounded-pill bg-secondary text-white"><StoreIcon className="size-8" /></span>
          <div className="flex-1">
            <h2 className="text-2xl font-black sm:text-3xl">{L(text.wholesaleTitle, locale)}</h2>
            {L(text.wholesaleText, locale) && <p className="mt-2 max-w-2xl text-ink-muted">{L(text.wholesaleText, locale)}</p>}
          </div>
          <ButtonLink href="/wholesale" size="lg">{t("wholesaleCta")}</ButtonLink>
        </div>
      </Reveal>
    </section>
  );
}

// ---------- Reviews (only real, approved reviews from the admin) ----------

export async function ReviewsSection({ reviews, text }: { reviews: HomeData["reviews"]; text: Text }) {
  if (!reviews.length) return null;
  const locale = await getLocale();
  return (
    <section className="container-page mt-20">
      <SectionTitle title={L(text.reviewsTitle, locale)} />
      <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
        {reviews.map((r) => (
          <figure key={r.id} className="w-[85%] shrink-0 snap-start rounded-card border border-line bg-surface p-6 sm:w-auto">
            {r.rating != null && r.rating > 0 && (
              <div className="mb-3 flex gap-0.5 text-accent" role="img" aria-label={`${r.rating}/5`}>
                {Array.from({ length: 5 }, (_, k) => <StarIcon key={k} className={`size-4 ${k < r.rating! ? "" : "opacity-25"}`} />)}
              </div>
            )}
            <blockquote className="leading-relaxed" lang={r.locale}>“{r.text}”</blockquote>
            <figcaption className="mt-4 flex items-center gap-3">
              {r.photo ? (
                <Image src={r.photo} alt="" width={40} height={40} className="size-10 rounded-pill object-cover" />
              ) : (
                <span className="grid size-10 place-items-center rounded-pill bg-primary-soft font-bold text-primary">{r.name.slice(0, 1)}</span>
              )}
              <span>
                <span className="block font-bold">{r.name}</span>
                {r.subtitle && <span className="block text-xs text-ink-muted">{r.subtitle}</span>}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

// ---------- Social strip ----------

export async function SocialSection({ images, text, instagram }: { images: HomeData["socialImages"]; text: Text; instagram: string }) {
  if (!images.length) return null;
  const [locale, t] = await Promise.all([getLocale(), getTranslations("home")]);
  return (
    <section className="mt-20">
      <div className="container-page">
        <SectionTitle title={L(text.socialTitle, locale)} cta={instagram ? { href: instagram, label: t("socialCta") } : undefined} />
      </div>
      <ul className="grid grid-cols-3 gap-1 sm:grid-cols-6">
        {images.slice(0, 12).map((img) => {
          const inner = (
            <>
              <Image src={img.url} alt={img.alt} fill sizes="(min-width: 640px) 17vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
              <span className="absolute inset-0 grid place-items-center bg-black/0 text-white opacity-0 transition group-hover:bg-black/30 group-hover:opacity-100"><InstagramIcon className="size-7" /></span>
            </>
          );
          const href = img.link || instagram;
          return (
            <li key={img.id} className="group relative aspect-square overflow-hidden">
              {href ? <a href={href} target="_blank" rel="noopener" className="absolute inset-0" aria-label={img.alt || "Instagram"}>{inner}</a> : inner}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// ---------- Newsletter ----------

export async function NewsletterSection({ text }: { text: Text }) {
  const locale = await getLocale();
  return (
    <section className="container-page mt-20">
      <Reveal>
        <div className="mx-auto max-w-2xl rounded-lg border border-line bg-surface p-8 text-center shadow-card">
          <h2 className="text-2xl font-black sm:text-3xl">{L(text.newsletterTitle, locale)}</h2>
          {L(text.newsletterText, locale) && <p className="mt-2 text-ink-muted">{L(text.newsletterText, locale)}</p>}
          <div className="mx-auto max-w-md text-start"><NewsletterForm source="home" tone="light" /></div>
        </div>
      </Reveal>
    </section>
  );
}
