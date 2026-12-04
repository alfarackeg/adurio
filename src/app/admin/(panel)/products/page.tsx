import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAT } from "@/admin/i18n";
import { PageHeader } from "@/admin/PageHeader";
import { btn } from "@/admin/styles";
import { ProductList } from "./ProductList";

export const metadata = { title: "Products" };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ line?: string; q?: string }> }) {
  await requireAdmin();
  const t = await getAT();
  const { line, q } = await searchParams;
  const categories = await db.category.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: true } } } });
  const current = categories.find((c) => c.slug === line) ?? null;
  const query = (q ?? "").trim();
  const products = await db.product.findMany({
    where: {
      ...(current ? { categoryId: current.id } : {}),
      ...(query ? { OR: [{ nameAr: { contains: query, mode: "insensitive" } }, { nameEn: { contains: query, mode: "insensitive" } }, { slug: { contains: query.toLowerCase() } }] } : {}),
    },
    include: { category: true, images: { where: { isMain: true }, take: 1 }, variants: { orderBy: { sortOrder: "asc" } } },
    orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }],
  });
  const rows = products.map((p) => ({
    id: p.id, nameAr: p.nameAr, nameEn: p.nameEn, slug: p.slug, line: p.category.slug, lineName: p.category.nameAr, lineNameEn: p.category.nameEn,
    color: p.brandColor, image: p.images[0]?.url ?? null, active: p.active, featured: p.featured,
    prices: p.variants.map((v) => (v.price === null ? null : Number(v.price))),
  }));
  return (
    <div>
      <PageHeader
        title={t("Products")}
        description={`${products.length} ${t("products")}`}
        actions={
          <>
            <Link href="/admin/products/prices" className={btn("outline")}>{t("Bulk prices")}</Link>
            <Link href={`/admin/products/new${current ? `?line=${current.slug}` : ""}`} className={btn()}>+ {t("New product")}</Link>
          </>
        }
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Link href="/admin/products" className={btn(current ? "outline" : "primary", "h-9")}>{t("All")}</Link>
        {categories.map((c) => (
          <Link key={c.id} href={`/admin/products?line=${c.slug}`} className={btn(current?.id === c.id ? "primary" : "outline", "h-9")}>
            {c.nameAr} · {c._count.products}
          </Link>
        ))}
        <form className="ms-auto" action="/admin/products">
          {current && <input type="hidden" name="line" value={current.slug} />}
          <input name="q" defaultValue={query} placeholder={t("Search…")} className="h-9 w-48 rounded-md border border-line bg-surface px-3 text-sm" />
        </form>
      </div>
      <ProductList rows={rows} sortable={Boolean(current) && !query} />
    </div>
  );
}
