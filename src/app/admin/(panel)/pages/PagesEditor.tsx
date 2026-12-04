"use client";

import { useRouter } from "next/navigation";
import { ActionForm, Details, LocalizedInput, Toggle } from "@/admin/ui";
import { useAT } from "@/admin/client-i18n";
import { savePageAction } from "@/app/admin/_actions/pages";

type P = { slug: string; titleAr: string; titleEn: string; bodyAr: string; bodyEn: string; isDraft: boolean; seoDescAr: string; seoDescEn: string };

export function PagesEditor({ pages }: { pages: P[] }) {
  const t = useAT();
  const router = useRouter();
  return (
    <section>
      <h2 className="mb-3 text-xl font-bold">{t("Pages")}</h2>
      <ul className="space-y-2">
        {pages.map((p) => (
          <li key={p.slug} className="rounded-md border border-line bg-surface p-3">
            <Details summary={<span className="flex items-center gap-2"><span className="font-semibold">{p.titleAr} — {p.titleEn}</span>{p.isDraft && <span className="rounded-pill bg-secondary-soft px-2 text-xs font-semibold">{t("Draft")}</span>}<a href={`/ar/${p.slug}`} target="_blank" className="text-xs text-primary" onClick={(e) => e.stopPropagation()}>/{p.slug} ↗</a></span>}>
              <ActionForm action={savePageAction} onSuccess={() => router.refresh()}>
                <input type="hidden" name="slug" value={p.slug} />
                <LocalizedInput label="Title" name="title" values={{ ar: p.titleAr, en: p.titleEn }} required />
                <LocalizedInput label="Content (Markdown)" name="body" values={{ ar: p.bodyAr, en: p.bodyEn }} markdown rows={14} />
                <LocalizedInput label="SEO description" name="seoDesc" values={{ ar: p.seoDescAr, en: p.seoDescEn }} multiline rows={2} />
                <Toggle label="Mark as draft" name="isDraft" defaultChecked={p.isDraft} />
              </ActionForm>
            </Details>
          </li>
        ))}
      </ul>
    </section>
  );
}
