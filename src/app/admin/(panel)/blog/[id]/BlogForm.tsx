"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { clsx } from "clsx";
import { ActionForm, Card, ConfirmAction, Field, ImageInput, btn, inputCls, uploadFile } from "@/admin/ui";
import { useAT, useAdminLocale } from "@/admin/client-i18n";
import { deleteBlogPostAction, saveBlogPostAction } from "@/app/admin/_actions/blog";
import { parseBlogFile } from "@/lib/blog-file";
import { renderMarkdown } from "@/lib/markdown";
import { BLOG_TEMPLATE } from "./example-file";
import "@/components/blog/article.css";

type Lang = "Ar" | "En";
type Values = {
  slug: string; titleAr: string; titleEn: string; excerptAr: string; excerptEn: string; bodyAr: string; bodyEn: string; seoTitleAr: string; seoTitleEn: string;
  cover: string; products: string[]; recipes: string[]; published: boolean; date: string;
};
type Option = { key: string; ar: string; en: string };

const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
const EMPTY: Values = { slug: "", titleAr: "", titleEn: "", excerptAr: "", excerptEn: "", bodyAr: "", bodyEn: "", seoTitleAr: "", seoTitleEn: "", cover: "", products: [], recipes: [], published: false, date: "" };
const IMG = /!\[([^\]]*)\]\(([^)\s]+)([^)]*)\)/g;
const base = (path: string) => decodeURIComponent(path.split(/[\\/]/).pop() ?? "").toLowerCase();

export function BlogForm({ post, products, recipes, site }: { post: (Values & { id: string }) | null; products: Option[]; recipes: Option[]; site: string }) {
  const t = useAT();
  const router = useRouter();
  const [v, setV] = useState<Values>(() => post ?? { ...EMPTY, date: today() });
  const [lang, setLang] = useState<Lang>(post && !post.bodyAr && post.bodyEn ? "En" : "Ar");
  const [view, setView] = useState<"write" | "preview">("write");
  const [coverKey, setCoverKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [notes, setNotes] = useState<{ ok: boolean; text: string }[]>([]);
  const [over, setOver] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  const set = (patch: Partial<Values>) => setV((x) => ({ ...x, ...patch }));
  const locale = lang === "Ar" ? "ar" : "en";
  const dir = lang === "Ar" ? "rtl" : "ltr";
  const title = v[`title${lang}`], body = v[`body${lang}`], excerpt = v[`excerpt${lang}`], seoTitle = v[`seoTitle${lang}`];

  /** Reads the chosen .md files (one per language) and uploads the pictures chosen with them. */
  const readFiles = async (files: File[]) => {
    const texts = files.filter((f) => /\.(md|markdown|mdx|txt)$/i.test(f.name));
    const pictures = files.filter((f) => f.type.startsWith("image/"));
    const say: { ok: boolean; text: string }[] = [];
    if (!texts.length) return setNotes([{ ok: false, text: t("Choose a file that ends with .md") }]);
    setBusy(true);
    setNotes([]);
    try {
      const parsed = await Promise.all(texts.map(async (f) => parseBlogFile(await f.text(), f.name)));
      const taken = parsed.filter((p) => (p.locale === "ar" ? v.titleAr || v.bodyAr : v.titleEn || v.bodyEn));
      if (taken.length && !window.confirm(t("This replaces what is written here now. Continue?"))) return;
      const urls = new Map<string, string>();
      for (const f of pictures) {
        try {
          urls.set(f.name.toLowerCase(), (await uploadFile(f)).url);
        } catch {
          say.push({ ok: false, text: `${t("This picture could not be uploaded:")} ${f.name}` });
        }
      }
      const absent = new Set<string>();
      const place = (src: string) => {
        if (/^(https?:\/\/|\/)/i.test(src) && !urls.has(base(src))) return src;
        const url = urls.get(base(src));
        if (!url) absent.add(src);
        return url ?? "";
      };
      const patch: Partial<Values> = {};
      for (const p of parsed) {
        const L: Lang = p.locale === "ar" ? "Ar" : "En";
        patch[`title${L}`] = p.title;
        patch[`excerpt${L}`] = p.excerpt;
        patch[`seoTitle${L}`] = p.seoTitle;
        patch[`body${L}`] = p.body.replace(IMG, (all, alt, src, rest) => { const url = place(src); return url ? `![${alt}](${url}${rest})` : all; });
        if (p.slug && !v.slug && !patch.slug) patch.slug = p.slug;
        const cover = p.cover && place(p.cover);
        if (cover) patch.cover = cover;
        if (p.date) patch.date = p.date;
        const known = (keys: string[], options: Option[]) => keys.filter((k) => options.some((o) => o.key === k));
        const missing = [...p.products.filter((k) => !products.some((o) => o.key === k)), ...p.recipes.filter((k) => !recipes.some((o) => o.key === k))];
        if (missing.length) say.push({ ok: false, text: `${t("Not found on the site, so left out:")} ${missing.join(", ")}` });
        if (p.products.length) patch.products = [...new Set([...(patch.products ?? []), ...known(p.products, products)])];
        if (p.recipes.length) patch.recipes = [...new Set([...(patch.recipes ?? []), ...known(p.recipes, recipes)])];
        if (!p.title) say.push({ ok: false, text: t("The file has no title. Write one below.") });
      }
      if (absent.size) say.push({ ok: false, text: `${t("Pictures named in the file but not chosen with it (choose the file and its pictures together):")} ${[...absent].join(", ")}` });
      set(patch);
      setCoverKey((k) => k + 1);
      setLang(parsed.some((p) => p.locale === "ar") ? "Ar" : "En");
      setNotes([{ ok: true, text: t("The file has been read. Check the article, then save.") }, ...say]);
    } finally {
      setBusy(false);
    }
  };

  /** Adds a picture where the cursor is. */
  const addPicture = async (f?: File) => {
    if (!f) return;
    setBusy(true);
    try {
      const { url } = await uploadFile(f);
      const at = area.current?.selectionStart ?? body.length;
      set({ [`body${lang}`]: `${body.slice(0, at).trimEnd()}\n\n![${title}](${url})\n\n${body.slice(at).trimStart()}` });
    } catch (e) {
      setNotes([{ ok: false, text: (e as Error).message }]);
    } finally {
      setBusy(false);
    }
  };

  const saveTemplate = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([BLOG_TEMPLATE], { type: "text/markdown" }));
    a.download = "adurio-article.md";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-6">
      <section
        className={clsx("rounded-card border-2 border-dashed bg-surface p-5 transition-colors sm:p-6", over ? "border-primary" : "border-line")}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); void readFiles([...e.dataTransfer.files]); }}
      >
        <h2 className="font-bold">{t("Upload a ready .md file")}</h2>
        <p className="mt-1 text-sm text-ink-muted">{t("It fills in the title, the Google description, the link and the text below. You can choose the Arabic and English files and their pictures together.")}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <label className={btn("primary", clsx("cursor-pointer", busy && "pointer-events-none opacity-60"))}>
            {busy ? t("Uploading…") : t("Choose a file")}
            {/* Not limited by type: phones grey out .md files when it is. */}
            <input type="file" multiple className="sr-only" data-testid="md-file" onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ""; if (files.length) void readFiles(files); }} />
          </label>
          <button type="button" className={btn("ghost")} onClick={saveTemplate}>{t("Download an example file")}</button>
        </div>
        {notes.length > 0 && <ul role="status" className="mt-4 space-y-1 text-sm font-semibold">{notes.map((n, i) => <li key={i} className={clsx("break-words", n.ok ? "text-success" : "text-danger")}>{n.text}</li>)}</ul>}
      </section>

      <ActionForm action={saveBlogPostAction} onSuccess={(res) => (post ? router.refresh() : res.id && router.replace(`/admin/blog/${res.id}`))} className="space-y-6">
        {post && <input type="hidden" name="id" value={post.id} />}
        {(["titleAr", "titleEn", "excerptAr", "excerptEn", "bodyAr", "bodyEn", "seoTitleAr", "seoTitleEn"] as const).map((k) => <input key={k} type="hidden" name={k} value={v[k]} />)}
        {v.products.map((k) => <input key={k} type="hidden" name="products" value={k} />)}
        {v.recipes.map((k) => <input key={k} type="hidden" name="recipes" value={k} />)}
        <input type="hidden" name="published" value={String(v.published)} />

        <Card>
          <div role="tablist" className="mb-5 flex gap-2">
            {(["Ar", "En"] as const).map((l) => (
              <button key={l} type="button" role="tab" aria-selected={lang === l} onClick={() => setLang(l)} className={btn(lang === l ? "primary" : "outline")}>
                {t(l === "Ar" ? "Arabic" : "English")}{l === "En" && !v.titleEn && !v.bodyEn ? ` (${t("optional")})` : ""}
              </button>
            ))}
          </div>
          <div className="space-y-4">
            <Field label="Article title"><input value={title} onChange={(e) => set({ [`title${lang}`]: e.target.value })} dir={dir} maxLength={200} className={clsx(inputCls, "text-lg font-bold")} /></Field>
            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold">{t("Text")}</span>
                <span className="flex gap-2">
                  <label className={btn("ghost", clsx("h-9 cursor-pointer px-3", busy && "pointer-events-none opacity-60"))}>{t("Add a picture")}<input type="file" accept="image/*" className="sr-only" onChange={(e) => { void addPicture(e.target.files?.[0]); e.target.value = ""; }} /></label>
                  <button type="button" className={btn("outline", "h-9 px-3")} onClick={() => setView(view === "write" ? "preview" : "write")}>{t(view === "write" ? "Preview" : "Edit")}</button>
                </span>
              </div>
              {view === "write"
                ? <textarea ref={area} aria-label={t("Text")} value={body} onChange={(e) => set({ [`body${lang}`]: e.target.value })} dir={dir} rows={20} className={clsx(inputCls, "leading-relaxed")} />
                : <div dir={dir} className="prose-adurio blog-body min-h-60 rounded-md border border-line bg-muted/40 p-4" dangerouslySetInnerHTML={{ __html: renderMarkdown(body, { locale }) }} />}
              <p className="mt-1 text-xs text-ink-muted">{t("Formatting: ## heading, **bold**, - list item, [text](https://link)")}</p>
            </div>
          </div>
        </Card>

        <Card title="In Google">
          <div className="space-y-4">
            <Field label="Description" hint="One or two sentences, up to about 155 letters. Also shown on the article's card.">
              <textarea value={excerpt} onChange={(e) => set({ [`excerpt${lang}`]: e.target.value })} dir={dir} rows={3} maxLength={400} className={clsx(inputCls, "leading-relaxed")} />
              <span className={clsx("mt-1 block text-xs", excerpt.length > 160 ? "text-danger" : "text-ink-muted")} dir="ltr">{excerpt.length} / 155</span>
            </Field>
            <Field label="Title in Google" hint="Leave empty to use the article's title."><input value={seoTitle} onChange={(e) => set({ [`seoTitle${lang}`]: e.target.value })} dir={dir} maxLength={200} className={inputCls} /></Field>
            <Field label="Article link" hint="Short, in English letters. Don't change it after publishing, or old links stop working.">
              <input name="slug" value={v.slug} onChange={(e) => set({ slug: e.target.value })} dir="ltr" placeholder="iced-coffee-syrup" className={inputCls} />
            </Field>
            <div dir={dir} className="rounded-md border border-line bg-white p-4 text-start font-[Arial,sans-serif]">
              <p className="truncate text-xs text-[#4d5156]" dir="ltr">{site} › {locale} › blog › {v.slug || "…"}</p>
              <p className="mt-1 line-clamp-2 text-lg leading-snug text-[#1a0dab]">{seoTitle || title || "…"}</p>
              <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-[#4d5156]">{excerpt || "…"}</p>
            </div>
          </div>
        </Card>

        <Card title="Cover, products and recipes">
          <div className="space-y-6">
            <ImageInput key={coverKey} label="Cover picture" name="cover" defaultValue={v.cover} aspect="aspect-[16/10]" hint="Optional. Without one, the cover is made from the photos of the products you choose." />
            <Picker label="Products under the article" options={products} value={v.products} onChange={(x) => set({ products: x })} />
            <Picker label="Recipes under the article" options={recipes} value={v.recipes} onChange={(x) => set({ recipes: x })} />
          </div>
        </Card>

        <Card>
          <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
            <Field label="Date"><input type="date" name="date" value={v.date} onChange={(e) => set({ date: e.target.value })} className={inputCls} /></Field>
            <label className="flex cursor-pointer items-start gap-3">
              <input type="checkbox" checked={v.published} onChange={(e) => set({ published: e.target.checked })} className="mt-1 size-5 accent-[var(--color-primary)]" />
              <span><span className="block text-sm font-semibold">{t("Publish on the site")}</span><span className="block text-xs text-ink-muted">{t("Without this, it is saved as a draft that only you can see.")}</span></span>
            </label>
          </div>
        </Card>
      </ActionForm>

      {post && (
        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
          <a href={`/${locale}/blog/preview/${post.id}`} target="_blank" className={btn("outline")}>{t("See the last saved version as a page")}</a>
          <ConfirmAction action={async (p, fd) => { const res = await deleteBlogPostAction(p, fd); if (res.ok) router.push("/admin/blog"); return res; }} fields={{ id: post.id }} label="Delete" />
        </div>
      )}
    </div>
  );
}

function Picker({ label, options, value, onChange }: { label: string; options: Option[]; value: string[]; onChange: (v: string[]) => void }) {
  const t = useAT();
  const locale = useAdminLocale();
  const [q, setQ] = useState("");
  const name = (k: string) => { const o = options.find((x) => x.key === k); return o ? o[locale] : k; };
  const found = q.trim() ? options.filter((o) => !value.includes(o.key) && `${o.ar} ${o.en}`.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 8) : [];
  return (
    <div>
      <p className="mb-2 text-sm font-semibold">{t(label)}</p>
      {value.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-2">
          {value.map((k) => (
            <li key={k} className="flex items-center gap-1 rounded-pill border border-line bg-muted ps-3 text-sm">
              {name(k)}<button type="button" onClick={() => onChange(value.filter((x) => x !== k))} aria-label={`${t("Remove")} ${name(k)}`} className="grid size-8 place-items-center text-danger">×</button>
            </li>
          ))}
        </ul>
      )}
      <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key !== "Enter") return; e.preventDefault(); if (found[0]) { onChange([...value, found[0].key]); setQ(""); } }} placeholder={t("Search…")} aria-label={t(label)} className={clsx(inputCls, "max-w-sm")} />
      {found.length > 0 && <ul className="mt-2 max-w-sm overflow-hidden rounded-md border border-line">{found.map((o) => <li key={o.key}><button type="button" onClick={() => { onChange([...value, o.key]); setQ(""); }} className="block w-full px-3 py-2 text-start text-sm hover:bg-muted">+ {o[locale]}</button></li>)}</ul>}
    </div>
  );
}
