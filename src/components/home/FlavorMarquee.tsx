import { getLocale, getTranslations } from "next-intl/server";
import { marqueeFlavors } from "@/data/catalog-nav";
import { DropIcon } from "@/components/ui/icons";

/** Infinite flavor strip; scrolls toward the reading direction. Phase 2 adds cut-out icons. */
export async function FlavorMarquee() {
  const t = await getTranslations("flavors");
  const rtl = (await getLocale()) === "ar";
  const items = [...marqueeFlavors, ...marqueeFlavors];
  return (
    <div className="mt-20 overflow-hidden border-y border-line bg-surface py-4" aria-hidden>
      <ul className={`flex w-max gap-10 ${rtl ? "animate-marquee-rtl" : "animate-marquee"} hover:[animation-play-state:paused]`}>
        {items.map((f, i) => (
          <li key={i} className="flex items-center gap-3 text-xl font-bold whitespace-nowrap sm:text-2xl">
            <DropIcon className="size-6" style={{ color: f.color, fill: f.color }} />
            {t(f.key)}
          </li>
        ))}
      </ul>
    </div>
  );
}
