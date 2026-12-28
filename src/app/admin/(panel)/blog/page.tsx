import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { postDate } from "@/lib/blog";
import { getAT, getAdminLocale } from "@/admin/i18n";
import { PageHeader } from "@/admin/PageHeader";
import { btn } from "@/admin/styles";

export const metadata = { title: "Blog" };

export default async function BlogAdminPage() {
  await requireAdmin();
  const [t, locale] = await Promise.all([getAT(), getAdminLocale()]);
  const posts = await db.blogPost.findMany({
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    select: { id: true, titleAr: true, titleEn: true, published: true, publishedAt: true },
  });
  return (
    <div className="max-w-4xl">
      <PageHeader title={t("Blog")} actions={<Link href="/admin/blog/new" className={btn()}>+ {t("New article")}</Link>} />
      <p className="mb-5 text-sm text-ink-muted">{t("Write an article here, or upload a ready .md file.")}</p>
      {posts.length === 0 && <p className="rounded-card border border-line bg-surface p-6 text-ink-muted">{t("No articles yet.")}</p>}
      <ul className="space-y-2">
        {posts.map((p) => (
          <li key={p.id}>
            <Link href={`/admin/blog/${p.id}`} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-card border border-line bg-surface p-4 hover:border-primary">
              <span className="min-w-0 basis-full font-bold sm:flex-1 sm:basis-0">{(locale === "ar" ? p.titleAr || p.titleEn : p.titleEn || p.titleAr)}</span>
              <span className="text-xs text-ink-muted">{postDate(p.publishedAt.toISOString(), locale)}</span>
              <span className={`rounded-pill px-2.5 py-0.5 text-xs font-semibold ${p.published ? "bg-success/15 text-success" : "bg-muted text-ink-muted"}`}>{t(p.published ? "Published" : "Draft")}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
