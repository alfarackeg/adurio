"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ActionForm, Card, ColorInput, LocalizedInput, Select, TextInput, Toggle, btn, inputCls, uploadFile } from "@/admin/ui";
import { useAT, useAdminLocale } from "@/admin/client-i18n";
import { saveProductAction } from "@/app/admin/_actions/products";

type Variant = { id?: string; labelAr: string; labelEn: string; price: string; sku: string };
type Img = { url: string; altAr: string; altEn: string; kind: "CUTOUT" | "LIFESTYLE"; isMain: boolean; width?: number | null; height?: number | null; blur?: string | null };
type Initial = {
  id: string; categoryId: string; slug: string; nameAr: string; nameEn: string; brandColor: string; descriptionAr: string; descriptionEn: string;
  bestUsedInAr: string; bestUsedInEn: string; featured: boolean; active: boolean; sugarFree: boolean; amazonUrl: string | null;
  seoTitleAr: string; seoTitleEn: string; seoDescAr: string; seoDescEn: string; variants: Variant[]; images: Img[]; tastes: string[]; pairsWith: string[];
} | null;

export function ProductForm({ initial, defaultCategory, categories, tastes, products }: {
  initial: Initial; defaultCategory: string; categories: { value: string; label: string }[];
  tastes: { slug: string; nameAr: string; nameEn: string }[]; products: { id: string; label: string; labelEn: string }[];
}) {
  const t = useAT();
  const locale = useAdminLocale();
  const router = useRouter();
  const p = initial;
  const [variants, setVariants] = useState<Variant[]>(p?.variants.length ? p.variants : [{ labelAr: "", labelEn: "", price: "", sku: "" }]);
  const [images, setImages] = useState<Img[]>(p?.images ?? []);
  const [uploading, setUploading] = useState(0);
  const [err, setErr] = useState("");
  const [pairFilter, setPairFilter] = useState("");
  const [pairs, setPairs] = useState<string[]>(p?.pairsWith ?? []);

  const addFiles = async (files: FileList | File[]) => {
    setErr("");
    for (const f of Array.from(files)) {
      setUploading((n) => n + 1);
      try {
        const r = await uploadFile(f);
        setImages((prev) => [...prev, { url: r.url, width: r.width, height: r.height, blur: r.blur, altAr: p?.nameAr ?? "", altEn: p?.nameEn ?? "", kind: prev.length ? "LIFESTYLE" : "CUTOUT", isMain: prev.length === 0 }]);
      } catch (e) {
        setErr((e as Error).message);
      } finally {
        setUploading((n) => n - 1);
      }
    }
  };
  const updImg = (i: number, patch: Partial<Img>) => setImages((prev) => prev.map((im, j) => (j === i ? { ...im, ...patch } : patch.isMain ? { ...im, isMain: false } : im)));
  const moveImg = (i: number, d: number) => setImages((prev) => {
    const n = [...prev];
    const j = i + d;
    if (j < 0 || j >= n.length) return prev;
    [n[i], n[j]] = [n[j], n[i]];
    return n;
  });

  return (
    <ActionForm
      action={saveProductAction}
      onSuccess={(r) => {
        if (!p && r.id) router.replace(`/admin/products/${r.id}`);
        else router.refresh();
      }}
      className="space-y-6"
    >
      {p && <input type="hidden" name="id" value={p.id} />}
      <input type="hidden" name="variants" value={JSON.stringify(variants)} />
      <input type="hidden" name="images" value={JSON.stringify(images)} />

      <Card>
        <div className="grid gap-4 md:grid-cols-2">
          <Select label="Product line" name="categoryId" defaultValue={p?.categoryId ?? defaultCategory} options={categories} />
          <TextInput label="Slug (URL)" name="slug" defaultValue={p?.slug} dir="ltr" hint="Lowercase English letters, numbers and dashes." />
          <TextInput label="Name (Arabic)" name="nameAr" defaultValue={p?.nameAr} required dir="rtl" />
          <TextInput label="Name (English)" name="nameEn" defaultValue={p?.nameEn} required dir="ltr" />
          <ColorInput label="Flavor color" name="brandColor" defaultValue={p?.brandColor ?? "#EB5435"} />
          <TextInput label="Amazon.eg link" name="amazonUrl" defaultValue={p?.amazonUrl ?? ""} dir="ltr" placeholder="https://www.amazon.eg/…" />
        </div>
        <div className="mt-4 flex flex-wrap gap-6">
          <Toggle label="Active" name="active" defaultChecked={p ? p.active : true} />
          <Toggle label="Featured" name="featured" defaultChecked={p?.featured} />
          <Toggle label="Sugar-free" name="sugarFree" defaultChecked={p?.sugarFree} />
        </div>
      </Card>

      <Card title="Sizes & prices">
        <p className="mb-3 text-xs text-ink-muted">{t("Empty price shows “Ask for price”.")}</p>
        <div className="space-y-2">
          {variants.map((v, i) => (
            <div key={v.id ?? `new-${i}`} className="grid grid-cols-2 gap-2 rounded-md border border-line p-2 sm:grid-cols-[1fr_1fr_8rem_8rem_auto]">
              <input aria-label={t("Size / packaging") + " AR"} placeholder={`${t("Size / packaging")} (${t("Arabic")})`} value={v.labelAr} dir="rtl" className={inputCls} onChange={(e) => setVariants((vs) => vs.map((x, j) => (j === i ? { ...x, labelAr: e.target.value } : x)))} />
              <input aria-label={t("Size / packaging") + " EN"} placeholder={`${t("Size / packaging")} (${t("English")})`} value={v.labelEn} dir="ltr" className={inputCls} onChange={(e) => setVariants((vs) => vs.map((x, j) => (j === i ? { ...x, labelEn: e.target.value } : x)))} />
              <input aria-label={t("Price (EGP)")} placeholder={t("Price (EGP)")} value={v.price} dir="ltr" inputMode="decimal" className={inputCls} onChange={(e) => setVariants((vs) => vs.map((x, j) => (j === i ? { ...x, price: e.target.value } : x)))} />
              <input aria-label={t("SKU")} placeholder={t("SKU")} value={v.sku} dir="ltr" className={inputCls} onChange={(e) => setVariants((vs) => vs.map((x, j) => (j === i ? { ...x, sku: e.target.value } : x)))} />
              <button type="button" className={btn("ghost", "text-danger")} disabled={variants.length === 1} onClick={() => setVariants((vs) => vs.filter((_, j) => j !== i))}>{t("Remove")}</button>
            </div>
          ))}
        </div>
        <button type="button" className={btn("outline", "mt-3")} onClick={() => setVariants((vs) => [...vs, { labelAr: "", labelEn: "", price: "", sku: "" }])}>+ {t("Add size")}</button>
      </Card>

      <Card title="Images">
        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); void addFiles(e.dataTransfer.files); }}
          className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed border-line bg-muted/50 p-6 text-center hover:border-primary"
        >
          <span className="font-semibold">{uploading ? `${t("Uploading…")} (${uploading})` : t("Drop images here or click to upload")}</span>
          <span className="text-xs text-ink-muted">{t("Images are converted to WebP automatically.")}</span>
          <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => e.target.files && addFiles(e.target.files)} />
        </label>
        {!images.length && <p className="mt-2 text-sm font-semibold text-danger">{t("A product without a photo is not shown on the site.")}</p>}
        {err && <p className="mt-2 text-sm text-danger">{err}</p>}
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {images.map((im, i) => (
            <li key={im.url + i} className={`rounded-md border p-3 ${im.isMain ? "border-primary ring-2 ring-primary/20" : "border-line"}`}>
              <div className="flex gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={im.url} alt="" className="size-24 shrink-0 rounded bg-muted object-contain" />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap gap-1">
                    <button type="button" className={btn(im.isMain ? "primary" : "outline", "h-8 px-2 text-xs")} onClick={() => updImg(i, { isMain: true })}>{im.isMain ? "★ " + t("Main image") : t("Set as main")}</button>
                    <select value={im.kind} onChange={(e) => updImg(i, { kind: e.target.value as Img["kind"] })} className="h-8 rounded-md border border-line bg-surface px-2 text-xs">
                      <option value="CUTOUT">{t("Cut-out")}</option>
                      <option value="LIFESTYLE">{t("Lifestyle")}</option>
                    </select>
                  </div>
                  <div className="flex gap-1">
                    <button type="button" className={btn("ghost", "h-8 px-2 text-xs")} onClick={() => moveImg(i, -1)} aria-label="↑">▲</button>
                    <button type="button" className={btn("ghost", "h-8 px-2 text-xs")} onClick={() => moveImg(i, 1)} aria-label="↓">▼</button>
                    <button type="button" className={btn("ghost", "h-8 px-2 text-xs text-danger")} onClick={() => setImages((prev) => { const n = prev.filter((_, j) => j !== i); if (im.isMain && n[0]) n[0] = { ...n[0], isMain: true }; return n; })}>{t("Remove")}</button>
                  </div>
                </div>
              </div>
              <div className="mt-2 grid gap-2">
                <input value={im.altAr} onChange={(e) => updImg(i, { altAr: e.target.value })} placeholder={`${t("Alt text")} (${t("Arabic")})`} dir="rtl" className={inputCls} />
                <input value={im.altEn} onChange={(e) => updImg(i, { altEn: e.target.value })} placeholder={`${t("Alt text")} (${t("English")})`} dir="ltr" className={inputCls} />
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <div className="space-y-4">
          <LocalizedInput label="Description" name="description" values={{ ar: p?.descriptionAr, en: p?.descriptionEn }} multiline rows={4} />
          <LocalizedInput label="Best used in" name="bestUsedIn" values={{ ar: p?.bestUsedInAr, en: p?.bestUsedInEn }} multiline rows={2} />
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">{t("Taste groups")}</legend>
            <div className="flex flex-wrap gap-2">
              {tastes.map((tg) => (
                <label key={tg.slug} className="flex cursor-pointer items-center gap-2 rounded-pill border border-line px-3 py-1.5 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary-soft">
                  <input type="checkbox" name="tastes" value={tg.slug} defaultChecked={p?.tastes.includes(tg.slug)} className="accent-[var(--color-primary)]" />
                  {locale === "ar" ? tg.nameAr : tg.nameEn}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      </Card>

      <Card title="Pairs well with">
        <input value={pairFilter} onChange={(e) => setPairFilter(e.target.value)} placeholder={t("Search…")} className={`${inputCls} mb-3 max-w-xs`} />
        {pairs.map((id) => <input key={id} type="hidden" name="pairsWith" value={id} />)}
        <div className="grid max-h-72 gap-1 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
          {products
            .filter((x) => !pairFilter || (x.label + x.labelEn).toLowerCase().includes(pairFilter.toLowerCase()) || pairs.includes(x.id))
            .map((x) => (
              <label key={x.id} className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-sm hover:bg-muted">
                <input type="checkbox" checked={pairs.includes(x.id)} onChange={(e) => setPairs((ps) => (e.target.checked ? [...ps, x.id] : ps.filter((y) => y !== x.id)))} className="accent-[var(--color-primary)]" />
                {locale === "ar" ? x.label : x.labelEn}
              </label>
            ))}
        </div>
      </Card>

      <Card title="SEO">
        <p className="mb-3 text-xs text-ink-muted">{t("Leave empty to use the default.")}</p>
        <div className="space-y-4">
          <LocalizedInput label="SEO title" name="seoTitle" values={{ ar: p?.seoTitleAr, en: p?.seoTitleEn }} />
          <LocalizedInput label="SEO description" name="seoDesc" values={{ ar: p?.seoDescAr, en: p?.seoDescEn }} multiline rows={2} />
        </div>
      </Card>
    </ActionForm>
  );
}
