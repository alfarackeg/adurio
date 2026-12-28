import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { ProductCardDTO } from "@/lib/catalog";
import { L } from "@/lib/format";
import type { Pairing } from "@/lib/pairings";
import { fruitsFor } from "@/components/luxe/Fruit";

/**
 * What to mix a product with. Each picture is split between the two flavors: this product's half, lit in its color with its own ingredients,
 * and the partner's half, their bottles meeting at a gold seam. The link goes to a drink that uses both when there is one.
 */
export async function GoesWith({ of, pairs }: { of: ProductCardDTO; pairs: Pairing[] }) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("product")]);
  const rtl = locale === "ar";
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {pairs.map(({ product: p, recipe }) => {
        // This product comes first in reading order, so on the right in Arabic.
        const [left, right] = rtl ? [p, of] : [of, p];
        const tint = (c: string) => `color-mix(in oklab, ${c} 46%, #120C08)`;
        const glow = (c: string, x: number) => `radial-gradient(48% 55% at ${x}% 88%, color-mix(in oklab, ${c} 85%, white 6%), transparent)`;
        return (
          <li key={p.id}>
            <Link href={recipe ? `/recipes/${recipe.slug}` : `/products/${p.line}/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-[1.4rem] bg-[#110B08] shadow-[0_0_0_1px_rgb(212_163_90/.16)_inset] transition-transform duration-500 hover:-translate-y-1.5">
              <span className="relative block aspect-square overflow-hidden" style={{ background: `linear-gradient(98deg, ${tint(left.color)} 49.7%, #D4A35A 49.7% 50.3%, ${tint(right.color)} 50.3%)` }}>
                <span aria-hidden className="absolute inset-0" style={{ background: `linear-gradient(180deg, rgb(13 9 7 / .55), transparent 55%), ${glow(left.color, 24)}, ${glow(right.color, 76)}` }} />
                <Half p={left} side="left" />
                <Half p={right} side="right" />
              </span>
              <span className="flex flex-1 flex-col p-3 sm:p-4">
                <span className="font-display text-lg leading-tight font-bold transition-colors group-hover:text-gold-soft sm:text-xl">{L(p.name, locale)}</span>
                <span className="mt-1 text-xs leading-snug text-ink-muted sm:text-sm">{recipe ? L(recipe.title, locale) : t("viewProduct")}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** One flavor's side of the picture: its bottle beside the seam and its ingredients towards the outer edge. */
function Half({ p, side }: { p: ProductCardDTO; side: "left" | "right" }) {
  const left = side === "left";
  const ratio = p.image?.width && p.image.height ? p.image.width / p.image.height : 0.3;
  const [big, small] = fruitsFor(p.slug);
  return (
    <span aria-hidden className={`absolute inset-y-0 w-1/2 ${left ? "left-0" : "right-0"}`}>
      {small && <Piece kind={small} className={`top-[9%] w-[34%] ${left ? "left-[7%]" : "right-[7%]"}`} />}
      {p.image && (
        <span className={`absolute bottom-[7%] ${ratio > 0.35 ? "top-[24%]" : "top-[12%]"} transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-1.5 ${left ? "right-[12%] -rotate-3" : "left-[12%] rotate-3"}`}>
          <Image src={p.image.url} alt="" width={Math.round(260 * ratio)} height={260} className="h-full w-auto max-w-none object-contain drop-shadow-[0_14px_12px_rgba(0,0,0,0.5)]" />
        </span>
      )}
      {big && <Piece kind={big} className={`bottom-[5%] w-[52%] ${left ? "left-[4%]" : "right-[4%]"}`} />}
    </span>
  );
}

function Piece({ kind, className }: { kind: string; className: string }) {
  return (
    <span className={`absolute transition-transform duration-700 group-hover:-translate-y-1 ${className}`}>
      <Image src={`/ingredients/fresh/${kind}.webp`} alt="" width={96} height={96} className="h-auto w-full" />
    </span>
  );
}
