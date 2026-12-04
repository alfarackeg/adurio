import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAT } from "@/admin/i18n";
import { PageHeader } from "@/admin/PageHeader";
import { CollectionEditor } from "@/admin/CollectionEditor";

export const metadata = { title: "Reviews" };

export default async function ReviewsPage() {
  await requireAdmin();
  const t = await getAT();
  const reviews = await db.review.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });
  return (
    <div className="max-w-4xl">
      <PageHeader title={t("Reviews")} description={t("Only approved reviews are shown on the site. Enter real reviews only.")} />
      <CollectionEditor collection="reviews" items={reviews} />
    </div>
  );
}
