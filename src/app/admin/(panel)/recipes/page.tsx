import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAT, getAdminLocale } from "@/admin/i18n";
import { PageHeader } from "@/admin/PageHeader";
import { btn } from "@/admin/styles";

export const metadata = { title: "Recipes" };

export default async function RecipesPage() {
  await requireAdmin();
  const t = await getAT();
  const locale = await getAdminLocale();
  const recipes = await db.recipe.findMany({ orderBy: { createdAt: "desc" }, include: { _count: { select: { ingredients: true } } } });
  return (
    <div className="max-w-5xl">
      <PageHeader title={t("Recipes")} actions={<Link href="/admin/recipes/new" className={btn()}>+ {t("New recipe")}</Link>} />
      <ul className="grid gap-3 sm:grid-cols-2">
        {recipes.map((r) => (
          <li key={r.id}>
            <Link href={`/admin/recipes/${r.id}`} className="flex items-center gap-3 rounded-card border border-line bg-surface p-3 hover:border-primary">
              <div className="size-16 shrink-0 overflow-hidden rounded-md bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {r.image && <img src={r.image} alt="" className="size-full object-cover" />}
              </div>
              <div className="min-w-0">
                <p className="truncate font-bold">{locale === "ar" ? r.titleAr : r.titleEn}</p>
                <p className="text-xs text-ink-muted">
                  {t(r.kind === "DRINK" ? "Drink" : "Dessert")} · {r._count.ingredients} {t("Ingredients")} · {r.published ? t("Published") : t("Hidden")}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
