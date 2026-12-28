import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { L } from "@/lib/format";
import type { Pairing } from "@/lib/pairings";
import { fruitsFor } from "@/components/luxe/Fruit";

/** What to mix a product with: the partners' bottles side by side, each lit in its own color, with a drink that uses both. */
export async function GoesWith({ pairs }: { pairs: Pairing[] }) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("product")]);
  return (
    <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-4 lg:grid-cols-6">
      {pairs.map(({ product: p, recipe }) => {
        const image = p.image!;
        const ratio = image.width && image.height ? image.width / image.height : 0.35;
        const fruits = fruitsFor(p.slug).slice(0, 2);
        const name = L(p.name, locale);
        return (
          <li key={p.id}>
            <Link href={recipe ? `/recipes/${recipe.slug}` : `/products/${p.line}/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-[1.2rem] bg-[#110B08] shadow-[0_0_0_1px_rgb(212_163_90/.16)_inset] transition-transform duration-500 hover:-translate-y-1.5">
              <span
                className="relative block aspect-[4/5] overflow-hidden"
                style={{ background: `radial-gradient(85% 60% at 50% 100%, color-mix(in oklab, ${p.color} 78%, transparent), transparent 80%), linear-gradient(180deg, color-mix(in oklab, ${p.color} 26%, #120C08), #0D0907)` }}
              >
                <span aria-hidden className="absolute inset-x-[22%] bottom-[5%] h-3 rounded-[100%] bg-black/50 blur-md" />
                <span className="absolute inset-x-0 top-[8%] bottom-[7%] transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-1.5 group-hover:scale-105">
                  <Image src={image.url} alt="" width={Math.round(220 * ratio)} height={220} className="mx-auto h-full w-auto max-w-[80%] object-contain drop-shadow-[0_14px_12px_rgba(0,0,0,0.5)]" />
                </span>
                {fruits.map((f, i) => (
                  <span key={i} aria-hidden className={`absolute w-[27%] drop-shadow-[0_8px_8px_rgba(0,0,0,0.5)] transition-transform duration-700 group-hover:-translate-y-1 ${i ? "end-[4%] bottom-[24%] w-[22%]" : "start-[4%] bottom-[6%]"}`}>
                    <Image src={`/ingredients/fresh/${f}.webp`} alt="" width={64} height={64} className="h-auto w-full" />
                  </span>
                ))}
              </span>
              <span className="flex flex-1 flex-col p-2.5 sm:p-3.5">
                <span className="font-display text-base leading-tight font-bold transition-colors group-hover:text-gold-soft sm:text-xl">{name}</span>
                <span className="mt-1 text-xs leading-snug text-ink-muted sm:text-sm">{recipe ? L(recipe.title, locale) : t("viewProduct")}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
