import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { RecipeCardDTO } from "@/lib/catalog";
import { L } from "@/lib/format";
import { CupIcon } from "@/components/ui/icons";

export async function RecipeCard({ r }: { r: RecipeCardDTO }) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations()]);
  return (
    <Link href={`/recipes/${r.slug}`} className="group block overflow-hidden rounded-card border border-line bg-surface transition-shadow hover:shadow-card">
      <div className="relative aspect-[4/3] overflow-hidden bg-[linear-gradient(135deg,var(--color-secondary-soft),var(--color-accent-soft))]">
        {r.image ? (
          <Image src={r.image} alt={L(r.title, locale)} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <CupIcon className="absolute inset-0 m-auto size-16 text-secondary/60" />
        )}
        <span className="absolute start-3 top-3 rounded-pill bg-surface/90 px-3 py-1 text-xs font-semibold">{t(r.kind === "DESSERT" ? "recipes.desserts" : "recipes.drinks")}</span>
      </div>
      <div className="p-4">
        <h3 className="font-bold group-hover:text-primary">{L(r.title, locale)}</h3>
        {L(r.summary, locale) && <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{L(r.summary, locale)}</p>}
        {(r.prepMinutes || r.servings) && (
          <p className="mt-2 text-xs font-semibold text-ink-muted">
            {[r.prepMinutes && t("common.prepMinutes", { n: r.prepMinutes }), r.servings && t("common.servings", { n: r.servings })].filter(Boolean).join(" · ")}
          </p>
        )}
      </div>
    </Link>
  );
}
