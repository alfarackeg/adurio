import Image, { getImageProps, type ImageProps } from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { RecipeCardDTO } from "@/lib/catalog";
import { L } from "@/lib/format";
import { fruitsFor, type FruitKind } from "@/components/luxe/Fruit";

/** Plain images: the recipes page shows hundreds of these, and next/image would start up each one in the browser. */
function Still(props: ImageProps) {
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
  return <img {...getImageProps(props).props} />;
}
const Piece = ({ kind, size }: { kind: FruitKind; size: number }) => <Still src={`/ingredients/fresh/${kind}.webp`} alt="" width={size} height={size} draggable={false} className="max-w-none" />;

/**
 * Recipe card. With no recipe photo, it is dressed with the Adurio products the recipe uses:
 * their cut-outs stand on a backdrop lit in their flavour colours. When the main product has no photo yet, the recipe's
 * ingredients stand in, so a side product is never taken for the main one.
 */
export async function RecipeCard({ r }: { r: RecipeCardDTO }) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations()]);
  const title = L(r.title, locale);
  const shots = !r.products[0]?.image ? [] : r.products.filter((p) => p.image?.width && p.image.height).slice(0, 2);
  const fruits = fruitsFor(r.slug);
  const c1 = r.products[0]?.color ?? "#EB5435";
  const c2 = r.products[1]?.color ?? c1;
  return (
    <Link href={`/recipes/${r.slug}`} className="group relative block overflow-hidden rounded-[1.6rem] bg-[#110B08] shadow-[0_0_0_1px_rgb(212_163_90/.16)_inset] transition-transform duration-500 hover:-translate-y-1.5">
      <div
        className="relative aspect-[4/3.4] overflow-hidden"
        style={{ background: `radial-gradient(70% 70% at 30% 85%, color-mix(in oklab, ${c1} 75%, transparent), transparent 70%), radial-gradient(60% 70% at 80% 20%, color-mix(in oklab, ${c2} 55%, transparent), transparent 70%), linear-gradient(160deg, color-mix(in oklab, ${c1} 35%, #120C08), #0D0907)` }}
      >
        {r.image ? (
          <Image src={r.image} alt={title} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
        ) : shots.length ? (
          <>
            <span aria-hidden className="absolute inset-x-[12%] bottom-[8%] h-6 rounded-[100%] bg-black/50 blur-lg" />
            {shots.map((p, i) => (
              <span
                key={i}
                className={`absolute bottom-[8%] h-[80%] transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${shots.length === 1 ? "left-1/2 -translate-x-1/2 group-hover:-translate-y-2 group-hover:scale-105" : i === 0 ? "start-[22%] -rotate-6 group-hover:-translate-x-2 group-hover:-rotate-12 rtl:group-hover:translate-x-2 rtl:group-hover:rotate-12" : "end-[22%] z-10 h-[70%] rotate-6 group-hover:translate-x-2 group-hover:rotate-12 rtl:group-hover:-translate-x-2 rtl:group-hover:-rotate-12"}`}
                style={{ aspectRatio: String(p.image!.width! / p.image!.height!) }}
              >
                <Still src={p.image!.url} alt="" fill sizes="20vw" className="object-contain drop-shadow-[0_22px_20px_rgba(0,0,0,0.55)]" />
              </span>
            ))}
            {fruits.slice(0, 3).map((f, i) => (
              <span key={i} aria-hidden className="absolute z-20 -translate-x-1/2 drop-shadow-[0_10px_10px_rgba(0,0,0,0.5)] transition-transform duration-700 group-hover:-translate-y-1.5" style={{ left: `${[14, 86, 83][i]}%`, top: `${[62, 66, 14][i]}%`, transitionDelay: `${i * 60}ms` }}>
                <Piece kind={f} size={[58, 52, 44][i]} />
              </span>
            ))}
          </>
        ) : (
          <span aria-hidden className="absolute inset-0">
            {fruits.slice(0, 4).map((f, i) => (
              <span key={i} className="absolute drop-shadow-[0_16px_16px_rgba(0,0,0,0.5)] transition-transform duration-700 group-hover:-translate-y-2 group-hover:rotate-12" style={{ left: `${[38, 18, 62, 44][i]}%`, top: `${[34, 54, 52, 16][i]}%`, transitionDelay: `${i * 60}ms` }}>
                <Piece kind={f} size={[96, 56, 64, 36][i]} />
              </span>
            ))}
          </span>
        )}
        <span className="absolute start-4 top-4 rounded-pill border border-white/15 bg-black/40 px-3 py-1 text-xs font-semibold tracking-[0.15em] text-gold-soft uppercase rtl:tracking-normal">
          {t(r.kind === "DESSERT" ? "recipes.desserts" : "recipes.drinks")}
        </span>
      </div>
      <div className="p-5">
        <h3 className="font-display text-2xl font-bold transition-colors group-hover:text-gold-soft">{title}</h3>
        {L(r.summary, locale) && <p className="mt-1.5 line-clamp-2 text-sm text-ink-muted">{L(r.summary, locale)}</p>}
        {(r.prepMinutes || r.servings) && (
          <p className="mt-3 text-xs font-semibold tracking-[0.15em] text-gold uppercase rtl:tracking-normal">
            {[r.prepMinutes && t("common.prepMinutes", { n: r.prepMinutes }), r.servings && t("common.servings", { n: r.servings })].filter(Boolean).join(" · ")}
          </p>
        )}
      </div>
    </Link>
  );
}
