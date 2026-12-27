import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import type { ComponentType, SVGProps } from "react";
import { Link } from "@/i18n/navigation";
import type { CategoryDTO, HomeData, ProductCardDTO, RecipeCardDTO } from "@/lib/catalog";
import type { SiteSettings } from "@/config/site";
import { L } from "@/lib/format";
import { Reveal } from "@/components/ui/Reveal";
import { ProductCard, ProductGrid } from "@/components/product/ProductCard";
import { RecipeCard } from "@/components/recipe/RecipeCard";
import { ProductVisual } from "@/components/product/ProductVisual";
import { LineHeading } from "./LineHeading";
import { NewsletterForm } from "@/components/layout/NewsletterForm";
import { Tilt } from "@/components/luxe/Tilt";
import {
  ArrowIcon, CupIcon, DropIcon, HeartIcon, InstagramIcon, LeafIcon, ListIcon, PlayIcon, SparkIcon, StarIcon, StoreIcon, TruckIcon,
} from "@/components/ui/icons";

type Text = SiteSettings["homeText"];

function SectionTitle({ title, subtitle, cta }: { title: string; subtitle?: string; cta?: { href: string; label: string } }) {
  return (
    <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
      <div>
        <span aria-hidden className="mb-4 block h-px w-16 bg-gradient-to-r from-gold to-transparent rtl:bg-gradient-to-l" />
        <h2 className="text-4xl text-balance sm:text-6xl">{title}</h2>
        {subtitle && <p className="mt-2 max-w-2xl text-ink-muted">{subtitle}</p>}
      </div>
      {cta && (
        <Link href={cta.href} className="lux-btn-ghost h-11 px-5 text-sm">
          {cta.label}<ArrowIcon className="size-4 rtl:-scale-x-100" />
        </Link>
      )}
    </Reveal>
  );
}

// ---------- Lines ----------

const BOTTLE_SLOTS: Record<number, string[]> = { 1: ["b-center"], 2: ["b-pair-l", "b-pair-r"], 3: ["b-center", "b-left", "b-right"] };

export async function LinesSection({ categories, text }: { categories: CategoryDTO[]; text: Text }) {
  if (!categories.length) return null;
  const [locale, t] = await Promise.all([getLocale(), getTranslations("home")]);
  return (
    <section className="mt-20 overflow-hidden py-4">
      <LineHeading eyebrow={t("linesEyebrow")} title={L(text.linesTitle, locale)} subtitle={L(text.linesSubtitle, locale)} />
      <div className="container-page !px-0 lg:!px-6">
        <div className="line-strip">
          {categories.map((c, ci) => {
            const name = L(c.name, locale);
            return (
              <Reveal key={c.id} delay={ci * 0.12} y={60} className="line-cell">
                <Tilt>
                  <Link href={`/products/${c.slug}`} className="line-card" style={{ ["--c" as string]: c.color }} aria-label={name}>
                    {c.count > 0 && (
                      <span className="line-card-count">{t.rich("lineFlavors", { count: c.count, b: (chunks) => <strong>{chunks}</strong> })}</span>
                    )}
                    <span className="line-card-bottles" aria-hidden>
                      {c.showcase.map((p, i) => {
                        const ratio = p.image?.width && p.image.height ? p.image.width / p.image.height : 0.42;
                        return (
                          <span key={p.slug} className={`line-card-bot ${BOTTLE_SLOTS[c.showcase.length][i]}`} style={{ aspectRatio: String(ratio), ...(ratio > 0.35 ? { height: "60%", maxWidth: "36%" } : {}) }}>
                            <ProductVisual image={p.image} line={c.slug} color={p.color} name={L(p.name, locale)} sizes="(min-width: 1024px) 12vw, 30vw" />
                          </span>
                        );
                      })}
                    </span>
                    <span className="line-card-info">
                      <span className="line-card-name">{name}</span>
                      <span className="line-card-cta"><ArrowIcon /><span className="line-card-cta-label">{t("lineCta")}</span></span>
                    </span>
                  </Link>
                </Tilt>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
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
  const row = (list: ProductCardDTO[], reverse: boolean, outline: boolean) => (
    <ul className={`flex w-max items-center gap-10 ${(rtl ? !reverse : reverse) ? "animate-marquee-rtl" : "animate-marquee"} hover:[animation-play-state:paused]`} style={{ ["--marquee-duration" as string]: "60s" }}>
      {[...list, ...list].map((p, i) => (
        <li key={i} aria-hidden={i >= list.length || undefined} className="flex items-center gap-10">
          <Link
            href={`/products/${p.line}/${p.slug}`} tabIndex={i >= list.length ? -1 : undefined}
            className={`font-display text-5xl whitespace-nowrap italic transition-colors duration-300 sm:text-7xl ${outline ? "text-outline hover:text-ink" : "text-ink hover:text-gold"}`}
          >
            {L(p.name, locale)}
          </Link>
          <span aria-hidden className="size-3 rotate-45 rounded-[3px]" style={{ background: p.color, boxShadow: `0 0 18px 3px color-mix(in oklab, ${p.color} 60%, transparent)` }} />
        </li>
      ))}
    </ul>
  );
  const half = Math.ceil(items.length / 2);
  return (
    <div className="relative mt-24 -rotate-2 overflow-hidden border-y border-gold/20 bg-[#0A0705] py-6 [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)] sm:py-8">
      <div className="space-y-3">
        {row(items.slice(0, half), false, false)}
        {row(items.slice(half), true, true)}
      </div>
    </div>
  );
}

// ---------- Best sellers ----------

export async function BestSellersSection({ products, text }: { products: ProductCardDTO[]; text: Text }) {
  const featured = products.filter((p) => p.featured && p.image).slice(0, 8);
  if (!featured.length) return null;
  const [locale, t] = await Promise.all([getLocale(), getTranslations("home")]);
  return (
    <section className="container-page mt-32">
      <SectionTitle title={L(text.bestSellersTitle, locale)} cta={{ href: "/products", label: t("bestSellersCta") }} />
      <ProductGrid>{featured.map((p, i) => <Reveal key={p.id} delay={(i % 4) * 0.08} y={50}><ProductCard p={p} /></Reveal>)}</ProductGrid>
    </section>
  );
}

// ---------- Café kit ----------

export async function KitSection({ tiers, text, categories }: { tiers: HomeData["bundleTiers"]; text: Text; categories: CategoryDTO[] }) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("home")]);
  const title = L(text.kitTitle, locale);
  if (!title) return null;
  return (
    <section className="container-page mt-32">
      <Reveal>
        <div className="glass relative isolate grid items-center gap-8 overflow-hidden rounded-[2rem] p-8 md:grid-cols-[1.2fr_1fr] md:p-14">
          <span aria-hidden className="absolute -end-24 -top-24 -z-10 size-80 rounded-full bg-primary/30 blur-3xl" />
          <span aria-hidden className="absolute -start-20 -bottom-28 -z-10 size-72 rounded-full bg-gold/15 blur-3xl" />
          <div>
            <span className="grid size-14 place-items-center rounded-pill border border-gold/40 text-gold"><ListIcon className="size-6" /></span>
            <h2 className="mt-6 text-4xl sm:text-5xl">{title}</h2>
            {L(text.kitText, locale) && <p className="mt-3 max-w-xl leading-relaxed text-ink-muted">{L(text.kitText, locale)}</p>}
            <Link href="/products" className="lux-btn mt-8">{t("kitCta")}<ArrowIcon className="size-5 rtl:-scale-x-100" /></Link>
          </div>
          {tiers.length === 0 && (
            <div aria-hidden className="relative flex h-64 items-end justify-center gap-3 sm:h-80 sm:gap-5">
              <span className="absolute inset-x-[8%] bottom-0 h-8 rounded-[100%] bg-[radial-gradient(closest-side,rgb(212_163_90/.35),transparent)]" />
              {categories.flatMap((c) => c.showcase.find((p) => p.image?.width && p.image.height) ?? []).map(({ image }) => {
                const ratio = image!.width! / image!.height!;
                return (
                  <span key={image!.id} className="relative mb-3 drop-shadow-[0_18px_18px_rgba(0,0,0,0.5)]" style={{ height: ratio > 0.35 ? "62%" : "92%", aspectRatio: String(ratio) }}>
                    <Image src={image!.url} alt="" fill sizes="(min-width: 768px) 10vw, 22vw" className="object-contain" />
                  </span>
                );
              })}
            </div>
          )}
          {tiers.length > 0 && (
            <ul className="grid gap-3">
              {tiers.map((tier) => (
                <li key={tier.id} className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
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

export async function WhySection({ cards, text }: { cards: HomeData["valueCards"]; text: Text }) {
  if (!cards.length) return null;
  const locale = await getLocale();
  return (
    <section className="container-page mt-32">
      <Reveal className="text-center">
        <span aria-hidden className="mx-auto mb-5 block h-px w-16 bg-gradient-to-r from-transparent via-gold to-transparent" />
        <h2 className="text-4xl sm:text-6xl">{L(text.whyTitle, locale)}</h2>
      </Reveal>
      <div className="mt-14 grid gap-px overflow-hidden rounded-[2rem] bg-gold/15 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c, i) => {
          const Icon = ICONS[c.icon] ?? DropIcon;
          return (
            <Reveal key={c.id} delay={i * 0.1} className="h-full">
              <div className="group relative h-full overflow-hidden bg-[#110B08] p-8 transition-colors duration-500 hover:bg-[#1A110B]">
                <span aria-hidden className="absolute -end-10 -top-10 size-40 rounded-full bg-primary/0 blur-3xl transition-colors duration-700 group-hover:bg-primary/25" />
                <span className="font-display text-5xl text-gold/30 transition-colors duration-500 group-hover:text-gold/70">{String(i + 1).padStart(2, "0")}</span>
                <span className="mt-6 grid size-12 place-items-center rounded-full border border-gold/30 text-gold transition-transform duration-500 group-hover:scale-110 group-hover:rotate-12"><Icon className="size-5" /></span>
                <h3 className="mt-5 font-display text-2xl font-bold">{L(c.title, locale)}</h3>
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
    <section className="container-page mt-32">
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
    <section className="container-page mt-32">
      <SectionTitle title={L(text.recipesTitle, locale)} cta={{ href: "/recipes", label: t("recipesCta") }} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{recipes.slice(0, 3).map((r, i) => <Reveal key={r.id} delay={i * 0.1} y={50}><RecipeCard r={r} /></Reveal>)}</div>
    </section>
  );
}

// ---------- Wholesale ----------

export async function WholesaleSection({ text }: { text: Text }) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("common")]);
  return (
    <section className="relative isolate mt-32 overflow-hidden border-y border-gold/15 py-24 sm:py-32">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_50%_100%,rgb(235_84_53/.35),transparent_70%),linear-gradient(180deg,#0D0907,#140C08)]" />
      <div aria-hidden dir="ltr" className="absolute top-1/2 left-1/2 -z-10 -translate-x-1/2 -translate-y-1/2 font-display text-[22vw] leading-none font-bold whitespace-nowrap text-outline opacity-30 select-none">Adurio®</div>
      <Reveal className="container-page text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full border border-gold/40 text-gold"><StoreIcon className="size-7" /></span>
        <h2 className="mx-auto mt-6 max-w-3xl text-4xl text-balance sm:text-6xl">{L(text.wholesaleTitle, locale)}</h2>
        {L(text.wholesaleText, locale) && <p className="mx-auto mt-5 max-w-2xl text-lg text-ink-muted">{L(text.wholesaleText, locale)}</p>}
        <Link href="/wholesale" className="lux-btn mt-10">{t("wholesaleCta")}<ArrowIcon className="size-5 rtl:-scale-x-100" /></Link>
      </Reveal>
    </section>
  );
}

// ---------- Reviews (only real, approved reviews from the admin) ----------

export async function ReviewsSection({ reviews, text }: { reviews: HomeData["reviews"]; text: Text }) {
  if (!reviews.length) return null;
  const locale = await getLocale();
  return (
    <section className="container-page mt-32">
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
    <section className="mt-32">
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
    <section className="container-page mt-32">
      <Reveal>
        <div className="glass relative isolate mx-auto max-w-3xl overflow-hidden rounded-[2rem] p-10 text-center sm:p-14">
          <span aria-hidden className="absolute -top-24 left-1/2 -z-10 size-72 -translate-x-1/2 rounded-full bg-primary/25 blur-3xl" />
          <h2 className="text-4xl sm:text-5xl">{L(text.newsletterTitle, locale)}</h2>
          {L(text.newsletterText, locale) && <p className="mt-2 text-ink-muted">{L(text.newsletterText, locale)}</p>}
          <div className="mx-auto max-w-md text-start"><NewsletterForm source="home" tone="light" /></div>
        </div>
      </Reveal>
    </section>
  );
}
