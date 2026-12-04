import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAT } from "@/admin/i18n";
import { PageHeader } from "@/admin/PageHeader";
import { btn } from "@/admin/styles";
import { RecipeForm } from "./RecipeForm";

export const metadata = { title: "Recipe" };

export default async function RecipeEditPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const t = await getAT();
  const { id } = await params;
  const isNew = id === "new";
  const [recipe, products] = await Promise.all([
    isNew ? null : db.recipe.findUnique({ where: { id }, include: { ingredients: { orderBy: { sortOrder: "asc" } } } }),
    db.product.findMany({ select: { id: true, nameAr: true, nameEn: true, category: { select: { nameAr: true, nameEn: true } } }, orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }] }),
  ]);
  if (!isNew && !recipe) notFound();
  return (
    <div className="max-w-5xl">
      <PageHeader
        title={isNew ? t("New recipe") : `${t("Edit recipe")}: ${recipe!.titleAr}`}
        actions={<>{recipe && <a href={`/ar/recipes/${recipe.slug}`} target="_blank" className={btn("outline")}>{t("View site")}</a>}<Link href="/admin/recipes" className={btn("ghost")}>{t("Back")}</Link></>}
      />
      <RecipeForm
        key={recipe?.updatedAt.toISOString() ?? "new"}
        recipe={recipe ? { ...recipe, ingredients: recipe.ingredients.map((i) => ({ textAr: i.textAr, textEn: i.textEn, productId: i.productId })) } : null}
        products={products.map((p) => ({ id: p.id, label: `${p.nameAr} · ${p.category.nameAr}`, labelEn: `${p.nameEn} · ${p.category.nameEn}` }))}
      />
    </div>
  );
}
