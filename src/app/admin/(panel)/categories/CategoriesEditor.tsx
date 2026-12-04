"use client";

import { useRouter } from "next/navigation";
import { ActionForm, Card, ColorInput, ConfirmAction, Details, ImageInput, LocalizedInput, SortableList, TextInput, Toggle } from "@/admin/ui";
import { CollectionEditor } from "@/admin/CollectionEditor";
import { useAT } from "@/admin/client-i18n";
import { deleteCategoryAction, reorderCategories, saveCategoryAction } from "@/app/admin/_actions/categories";

type Cat = {
  id: string; slug: string; nameAr: string; nameEn: string; blurbAr: string; blurbEn: string; introAr: string; introEn: string; image: string | null;
  color: string; active: boolean; seoTitleAr: string; seoTitleEn: string; seoDescAr: string; seoDescEn: string; count: number;
};

export function CategoriesEditor({ categories, tastes }: { categories: Cat[]; tastes: ({ id: string } & Record<string, unknown>)[] }) {
  const t = useAT();
  const router = useRouter();
  const form = (c?: Cat) => (
    <ActionForm action={saveCategoryAction} onSuccess={() => router.refresh()} resetOnSuccess={!c}>
      {c && <input type="hidden" name="id" value={c.id} />}
      <div className="grid gap-4 md:grid-cols-2">
        <TextInput label="Name (Arabic)" name="nameAr" defaultValue={c?.nameAr} required dir="rtl" />
        <TextInput label="Name (English)" name="nameEn" defaultValue={c?.nameEn} required dir="ltr" />
        <TextInput label="Slug (URL)" name="slug" defaultValue={c?.slug} dir="ltr" hint="Lowercase English letters, numbers and dashes." />
        <ColorInput label="Tile color" name="color" defaultValue={c?.color ?? "#0E7C4A"} />
      </div>
      <Toggle label="Active" name="active" defaultChecked={c ? c.active : true} />
      <LocalizedInput label="Short description" name="blurb" values={{ ar: c?.blurbAr, en: c?.blurbEn }} />
      <LocalizedInput label="Intro paragraph (category page)" name="intro" values={{ ar: c?.introAr, en: c?.introEn }} multiline rows={4} />
      <ImageInput label="Tile image" name="image" defaultValue={c?.image} aspect="aspect-[4/5]" />
      <LocalizedInput label="SEO title" name="seoTitle" values={{ ar: c?.seoTitleAr, en: c?.seoTitleEn }} />
      <LocalizedInput label="SEO description" name="seoDesc" values={{ ar: c?.seoDescAr, en: c?.seoDescEn }} multiline rows={2} />
    </ActionForm>
  );
  return (
    <div className="space-y-6">
      <Card title="Categories">
        <SortableList
          items={categories}
          onReorder={async (ids) => { await reorderCategories(ids); }}
          render={(c) => (
            <Details summary={<span className="flex items-center gap-3"><span className="size-4 rounded-pill" style={{ background: c.color }} /><span className="font-semibold">{c.nameAr} — {c.nameEn}</span><span className="text-xs text-ink-muted">{c.count} {t("products")}</span>{!c.active && <span className="rounded-pill bg-muted px-2 text-xs">{t("Hidden")}</span>}</span>}>
              {form(c)}
              <div className="mt-3 border-t border-line pt-3"><ConfirmAction action={deleteCategoryAction} fields={{ id: c.id }} label="Delete" /></div>
            </Details>
          )}
        />
        <div className="mt-3 rounded-md border border-dashed border-primary/40 bg-primary-soft/30 p-3">
          <Details summary={<span className="font-semibold text-primary">+ {t("Add new")}</span>}>{form()}</Details>
        </div>
      </Card>
      <Card title="Taste groups"><CollectionEditor collection="tasteGroups" items={tastes} /></Card>
    </div>
  );
}
