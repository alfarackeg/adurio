import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAT } from "@/admin/i18n";
import { PageHeader } from "@/admin/PageHeader";
import { CollectionEditor } from "@/admin/CollectionEditor";
import { PagesEditor } from "./PagesEditor";

export const metadata = { title: "Pages" };

const ORDER = ["about", "shipping", "returns", "privacy", "terms"];

export default async function PagesAdmin() {
  await requireAdmin();
  const t = await getAT();
  const [pages, faq] = await Promise.all([db.page.findMany(), db.faqItem.findMany({ orderBy: { sortOrder: "asc" } })]);
  const sorted = ORDER.map((slug) => pages.find((p) => p.slug === slug) ?? { slug, titleAr: slug, titleEn: slug, bodyAr: "", bodyEn: "", isDraft: true, seoDescAr: "", seoDescEn: "" });
  return (
    <div className="max-w-5xl space-y-8">
      <PageHeader title={t("Pages & FAQ")} />
      <PagesEditor pages={sorted.map(({ slug, titleAr, titleEn, bodyAr, bodyEn, isDraft, seoDescAr, seoDescEn }) => ({ slug, titleAr, titleEn, bodyAr, bodyEn, isDraft, seoDescAr, seoDescEn }))} />
      <section>
        <h2 className="mb-3 text-xl font-bold">{t("FAQ")}</h2>
        <CollectionEditor collection="faq" items={faq} />
      </section>
    </div>
  );
}
