import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAT } from "@/admin/i18n";
import { PageHeader } from "@/admin/PageHeader";
import { CategoriesEditor } from "./CategoriesEditor";

export const metadata = { title: "Categories" };

export default async function CategoriesPage() {
  await requireAdmin();
  const t = await getAT();
  const [categories, tastes] = await Promise.all([
    db.category.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: true } } } }),
    db.tasteGroup.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  return (
    <div className="max-w-5xl">
      <PageHeader title={t("Categories")} />
      <CategoriesEditor categories={categories.map(({ _count, ...c }) => ({ ...c, count: _count.products }))} tastes={tastes} />
    </div>
  );
}
