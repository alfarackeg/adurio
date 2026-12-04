import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAT } from "@/admin/i18n";
import { PageHeader } from "@/admin/PageHeader";
import { btn } from "@/admin/styles";
import { ProductForm } from "./ProductForm";

export const metadata = { title: "Product" };

export default async function ProductEditPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ line?: string }> }) {
  await requireAdmin();
  const t = await getAT();
  const { id } = await params;
  const { line } = await searchParams;
  const isNew = id === "new";
  const [product, categories, tastes, all] = await Promise.all([
    isNew ? null : db.product.findUnique({ where: { id }, include: { variants: { orderBy: { sortOrder: "asc" } }, images: { orderBy: { sortOrder: "asc" } }, tasteGroups: true, pairsWith: { select: { id: true } }, category: true } }),
    db.category.findMany({ orderBy: { sortOrder: "asc" } }),
    db.tasteGroup.findMany({ orderBy: { sortOrder: "asc" } }),
    db.product.findMany({ select: { id: true, nameAr: true, nameEn: true, category: { select: { nameAr: true, nameEn: true } } }, orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }] }),
  ]);
  if (!isNew && !product) notFound();
  const defaultCategory = categories.find((c) => c.slug === line)?.id ?? categories[0]?.id ?? "";
  const initial = product
    ? {
        ...product,
        variants: product.variants.map((v) => ({ id: v.id, labelAr: v.labelAr, labelEn: v.labelEn, sku: v.sku, price: v.price === null ? "" : String(Number(v.price)) })),
        images: product.images.map(({ url, altAr, altEn, kind, isMain, width, height, blur }) => ({ url, altAr, altEn, kind, isMain, width, height, blur })),
        tastes: product.tasteGroups.map((t) => t.slug),
        pairsWith: product.pairsWith.map((p) => p.id),
      }
    : null;
  return (
    <div className="max-w-5xl">
      <PageHeader
        title={isNew ? t("New product") : `${t("Edit product")}: ${product!.nameAr}`}
        actions={
          <>
            {product && <a href={`/ar/products/${product.category.slug}/${product.slug}`} target="_blank" className={btn("outline")}>{t("View site")}</a>}
            <Link href="/admin/products" className={btn("ghost")}>{t("Back")}</Link>
          </>
        }
      />
      <ProductForm
        key={product?.updatedAt.toISOString() ?? "new"}
        initial={initial}
        defaultCategory={defaultCategory}
        categories={categories.map((c) => ({ value: c.id, label: `${c.nameAr} — ${c.nameEn}` }))}
        tastes={tastes.map((t) => ({ slug: t.slug, nameAr: t.nameAr, nameEn: t.nameEn }))}
        products={all.filter((p) => p.id !== product?.id).map((p) => ({ id: p.id, label: `${p.nameAr} · ${p.category.nameAr}`, labelEn: `${p.nameEn} · ${p.category.nameEn}` }))}
      />
    </div>
  );
}
