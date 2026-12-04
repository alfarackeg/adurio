import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAT, getAdminLocale } from "@/admin/i18n";
import { PageHeader } from "@/admin/PageHeader";
import { btn } from "@/admin/styles";
import { PriceTable } from "./PriceTable";

export const metadata = { title: "Prices" };

export default async function PricesPage() {
  await requireAdmin();
  const t = await getAT();
  const locale = await getAdminLocale();
  const variants = await db.productVariant.findMany({
    include: { product: { include: { category: true } } },
    orderBy: [{ product: { category: { sortOrder: "asc" } } }, { product: { sortOrder: "asc" } }, { sortOrder: "asc" }],
  });
  const rows = variants.map((v) => ({
    id: v.id,
    productId: v.product.id,
    product: locale === "ar" ? v.product.nameAr : v.product.nameEn,
    line: locale === "ar" ? v.product.category.nameAr : v.product.category.nameEn,
    color: v.product.brandColor,
    active: v.product.active,
    labelAr: v.labelAr, labelEn: v.labelEn, sku: v.sku,
    price: v.price === null ? "" : String(Number(v.price)),
  }));
  return (
    <div>
      <PageHeader title={t("Bulk prices")} description={t("Type prices and press Save. Empty = Ask for price.")} actions={<Link href="/admin/products" className={btn("ghost")}>{t("Back")}</Link>} />
      <PriceTable rows={rows} />
    </div>
  );
}
