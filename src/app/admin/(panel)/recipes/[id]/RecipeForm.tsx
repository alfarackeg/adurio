"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ActionForm, Card, ConfirmAction, ImageInput, LocalizedInput, Select, TextInput, Toggle, btn, inputCls } from "@/admin/ui";
import { useAT, useAdminLocale } from "@/admin/client-i18n";
import { deleteRecipeAction, saveRecipeAction } from "@/app/admin/_actions/recipes";

type Ing = { textAr: string; textEn: string; productId: string | null };
type R = {
  id: string; slug: string; kind: "DRINK" | "DESSERT"; titleAr: string; titleEn: string; summaryAr: string; summaryEn: string; stepsAr: string; stepsEn: string;
  notesAr: string; notesEn: string; image: string | null; prepMinutes: number | null; servings: number | null; published: boolean; ingredients: Ing[];
} | null;

export function RecipeForm({ recipe: r, products }: { recipe: R; products: { id: string; label: string; labelEn: string }[] }) {
  const t = useAT();
  const locale = useAdminLocale();
  const router = useRouter();
  const [ings, setIngs] = useState<Ing[]>(r?.ingredients.length ? r.ingredients : [{ textAr: "", textEn: "", productId: null }]);
  const upd = (i: number, patch: Partial<Ing>) => setIngs((xs) => xs.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  return (
    <div className="space-y-6">
      <ActionForm action={saveRecipeAction} onSuccess={(res) => (r ? router.refresh() : res.id && router.replace(`/admin/recipes/${res.id}`))} className="space-y-6">
        {r && <input type="hidden" name="id" value={r.id} />}
        <input type="hidden" name="ingredients" value={JSON.stringify(ings)} />
        <Card>
          <div className="grid gap-4 md:grid-cols-2">
            <TextInput label="Name (Arabic)" name="titleAr" defaultValue={r?.titleAr} required dir="rtl" />
            <TextInput label="Name (English)" name="titleEn" defaultValue={r?.titleEn} required dir="ltr" />
            <TextInput label="Slug (URL)" name="slug" defaultValue={r?.slug} dir="ltr" hint="Lowercase English letters, numbers and dashes." />
            <Select label="Type" name="kind" defaultValue={r?.kind ?? "DRINK"} options={[{ value: "DRINK", label: "Drink" }, { value: "DESSERT", label: "Dessert" }]} />
            <TextInput label="Prep time (minutes)" name="prepMinutes" type="number" defaultValue={r?.prepMinutes} dir="ltr" />
            <TextInput label="Servings" name="servings" type="number" defaultValue={r?.servings} dir="ltr" />
          </div>
          <div className="mt-4"><Toggle label="Published" name="published" defaultChecked={r ? r.published : true} /></div>
          <div className="mt-4 space-y-4">
            <ImageInput label="Image" name="image" defaultValue={r?.image} aspect="aspect-[4/3]" />
            <LocalizedInput label="Summary" name="summary" values={{ ar: r?.summaryAr, en: r?.summaryEn }} multiline rows={2} />
          </div>
        </Card>
        <Card title="Ingredients">
          <div className="space-y-2">
            {ings.map((ing, i) => (
              <div key={i} className="grid gap-2 rounded-md border border-line p-2 md:grid-cols-[1fr_1fr_14rem_auto]">
                <input value={ing.textAr} onChange={(e) => upd(i, { textAr: e.target.value })} placeholder={t("Arabic")} dir="rtl" className={inputCls} />
                <input value={ing.textEn} onChange={(e) => upd(i, { textEn: e.target.value })} placeholder={t("English")} dir="ltr" className={inputCls} />
                <select value={ing.productId ?? ""} onChange={(e) => upd(i, { productId: e.target.value || null })} className={inputCls} aria-label={t("Linked product")}>
                  <option value="">{t("Linked product")}: {t("None")}</option>
                  {products.map((p) => <option key={p.id} value={p.id}>{locale === "ar" ? p.label : p.labelEn}</option>)}
                </select>
                <button type="button" className={btn("ghost", "text-danger")} onClick={() => setIngs((xs) => xs.filter((_, j) => j !== i))}>{t("Remove")}</button>
              </div>
            ))}
          </div>
          <button type="button" className={btn("outline", "mt-3")} onClick={() => setIngs((xs) => [...xs, { textAr: "", textEn: "", productId: null }])}>+ {t("Add ingredient")}</button>
        </Card>
        <Card>
          <div className="space-y-4">
            <LocalizedInput label="Steps (one per line)" name="steps" values={{ ar: r?.stepsAr, en: r?.stepsEn }} multiline rows={6} />
            <LocalizedInput label="Extra notes" name="notes" values={{ ar: r?.notesAr, en: r?.notesEn }} markdown rows={4} />
          </div>
        </Card>
      </ActionForm>
      {r && <ConfirmAction action={async (p, fd) => { const res = await deleteRecipeAction(p, fd); if (res.ok) router.push("/admin/recipes"); return res; }} fields={{ id: r.id }} label="Delete" />}
    </div>
  );
}
