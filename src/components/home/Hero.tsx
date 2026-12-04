import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowIcon } from "@/components/ui/icons";
import { HeroVisual } from "./HeroVisual";

/**
 * Hero. Phase 4 turns this into the admin-managed slider (HeroSlide table);
 * this first slide is the default when no slides are set.
 */
export async function Hero() {
  const t = await getTranslations();
  return (
    <section className="container-page pt-2 sm:pt-4">
      <div className="relative overflow-hidden rounded-lg bg-[radial-gradient(120%_120%_at_20%_10%,var(--color-primary)_0%,var(--color-primary-ink)_70%)] text-on-primary">
        <div className="pointer-events-none absolute -end-24 -top-24 size-72 rounded-full bg-secondary/80 blur-2xl" aria-hidden />
        <div className="pointer-events-none absolute -start-16 -bottom-20 size-64 rounded-full bg-accent/60 blur-2xl" aria-hidden />
        <div className="relative grid items-center gap-6 px-6 py-12 sm:px-10 md:grid-cols-2 md:py-16 lg:px-16">
          <div className="text-center md:text-start">
            <p className="inline-flex rounded-pill bg-on-primary/15 px-3 py-1 text-sm font-semibold">{t("home.heroEyebrow")}</p>
            <h1 className="mt-4 text-4xl leading-tight font-black sm:text-5xl lg:text-6xl">{t("home.heroTitle")}</h1>
            <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-on-primary/85 md:mx-0">{t("home.heroSubtitle")}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
              <ButtonLink href="/products" variant="light" size="lg">
                {t("common.browseProducts")}
                <ArrowIcon className="size-5 rtl:-scale-x-100" />
              </ButtonLink>
              <ButtonLink href="/wholesale" variant="outlineLight" size="lg">
                {t("common.wholesaleCta")}
              </ButtonLink>
            </div>
          </div>
          <div className="flex justify-center">
            <HeroVisual />
          </div>
        </div>
      </div>
    </section>
  );
}
