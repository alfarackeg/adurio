import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { productLines } from "@/data/catalog-nav";
import { Reveal } from "@/components/ui/Reveal";
import { ArrowIcon } from "@/components/ui/icons";

/** "Pick your line" category tiles. Product counts are added in phase 4 (computed from the DB). */
export async function LineTiles() {
  const t = await getTranslations();
  return (
    <section className="container-page mt-20">
      <Reveal className="text-center">
        <h2 className="text-3xl font-black sm:text-4xl">{t("home.linesTitle")}</h2>
        <p className="mt-2 text-ink-muted">{t("home.linesSubtitle")}</p>
      </Reveal>
      <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {productLines.map((line, i) => (
          <Reveal key={line.slug} delay={i * 0.08}>
            <Link
              href={`/products/${line.slug}`}
              className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-card p-4 text-white shadow-card transition-transform duration-300 hover:-translate-y-1 sm:p-6"
              style={{ background: `linear-gradient(160deg, color-mix(in oklab, ${line.color} 70%, white) 0%, ${line.color} 55%, color-mix(in oklab, ${line.color} 70%, black) 100%)` }}
            >
              {line.key === "toppings" && <Drip />}
              <span className="absolute end-4 top-4 grid size-10 place-items-center rounded-pill bg-white/20 backdrop-blur transition-transform group-hover:scale-110">
                <ArrowIcon className="size-5 rtl:-scale-x-100" />
              </span>
              <span className="text-xl font-black sm:text-2xl">{t(`lines.${line.key}`)}</span>
              <span className="mt-1 line-clamp-2 text-sm text-white/85">{t(`lines.${line.key}Blurb`)}</span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/** Chocolate drip along the tile's top edge; extends on hover. */
function Drip() {
  return (
    <svg className="absolute inset-x-0 top-0 h-20 w-full origin-top scale-y-60 transition-transform duration-700 ease-out group-hover:scale-y-100" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden>
      <path
        fill="#3E2014"
        d="M0 0h200v14c-6 0-8 4-8 12s-3 12-7 12-7-4-7-12-3-10-8-10-8 4-8 22-4 18-8 18-8-4-8-18-3-20-9-20-8 6-8 14-4 10-7 10-6-3-6-10-4-12-10-12-9 8-9 26-4 24-8 24-8-6-8-24-4-26-10-26-8 4-8 10-3 8-6 8-6-3-6-8-4-6-8-6V0Z"
      />
    </svg>
  );
}
