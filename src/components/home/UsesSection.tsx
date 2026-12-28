import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { ProductCardDTO } from "@/lib/catalog";
import { L } from "@/lib/format";
import { USES } from "@/lib/uses";
import { Reveal } from "@/components/ui/Reveal";
import { LineHeading } from "./LineHeading";

/** "What are you making?": picks the drink first, then shows every product that suits it. */
export async function UsesSection({ products }: { products: ProductCardDTO[] }) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("uses")]);
  const taken = new Set<string>();
  const tiles = USES.flatMap((u) => {
    const suited = products.filter((p) => p.uses.includes(u.slug));
    const shots = suited.filter((p) => p.image?.kind === "CUTOUT" && p.image.width && p.image.height && !taken.has(p.id));
    const shot = shots.find((p) => `${p.line}/${p.slug}` === u.pick) ?? shots[0];
    if (!shot) return [];
    taken.add(shot.id);
    return [{ ...u, count: suited.length, shot }];
  });
  if (tiles.length < 4) return null;
  return (
    <section className="mt-20 overflow-hidden py-4">
      <LineHeading eyebrow={t("eyebrow")} title={t("title")} subtitle={t("subtitle")} />
      <ul className="container-page grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {tiles.map(({ slug, name, count, shot }, i) => (
          <li key={slug}>
            <Reveal delay={(i % 4) * 0.08} y={40} className="h-full">
              <Link
                href={`/products?use=${slug}#list`}
                className="group relative isolate flex h-44 flex-col justify-end overflow-hidden rounded-[1.4rem] border border-gold/20 bg-(--c-card) p-4 transition-colors duration-500 hover:border-gold/60 sm:h-60 sm:rounded-[1.8rem] sm:p-6"
              >
                <span aria-hidden className="absolute inset-0 -z-20" style={{ background: `radial-gradient(90% 80% at ${locale === "ar" ? "20%" : "80%"} 30%, color-mix(in oklab, ${shot.color} var(--pool-48), transparent), transparent 75%)` }} />
                <span aria-hidden className="absolute top-3 end-3 -z-10 h-[118%] rotate-6 transition-transform duration-700 group-hover:-translate-y-2 group-hover:rotate-2 sm:end-7 rtl:-rotate-6 rtl:group-hover:-rotate-2" style={{ aspectRatio: String(shot.image!.width! / shot.image!.height!) }}>
                  <Image src={shot.image!.url} alt="" fill sizes="(min-width: 1024px) 9vw, 22vw" className="object-contain" />
                </span>
                <span aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-background via-background/45 via-45% to-transparent to-80%" />
                <span className="font-display text-2xl leading-tight font-bold text-balance sm:text-3xl">{L(name, locale)}</span>
                <span className="mt-1 text-sm font-semibold text-gold-soft">{t("count", { count })}</span>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
