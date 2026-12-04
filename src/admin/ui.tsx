"use client";

import { useActionState, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { clsx } from "clsx";
import { useAT } from "./client-i18n";
import type { ActionResult } from "./types";
import { renderMarkdown } from "@/lib/markdown";
import { btn, inputCls } from "./styles";

export { btn, inputCls };

type Action = (prev: ActionResult | null, fd: FormData) => Promise<ActionResult>;


// ---------------- Forms ----------------

export function ActionForm({
  action, children, submitLabel, className, resetOnSuccess, onSuccess, hideSubmit, id,
}: {
  action: Action; children: ReactNode; submitLabel?: string; className?: string; resetOnSuccess?: boolean;
  onSuccess?: (r: ActionResult) => void; hideSubmit?: boolean; id?: string;
}) {
  const t = useAT();
  const [state, formAction] = useActionState(action, null);
  const formRef = useRef<HTMLFormElement>(null);
  const [shown, setShown] = useState<ActionResult | null>(null);
  const lastHandled = useRef<ActionResult | null>(null);

  useEffect(() => {
    if (!state || state === lastHandled.current) return;
    lastHandled.current = state;
    setShown(state);
    if (state.ok) {
      if (resetOnSuccess) formRef.current?.reset();
      onSuccess?.(state);
    }
    const timer = setTimeout(() => setShown(null), 3500);
    return () => clearTimeout(timer);
  }, [state, resetOnSuccess, onSuccess]);

  return (
    <form ref={formRef} action={formAction} className={clsx("space-y-4", className)} id={id} noValidate={false}>
      {children}
      {!hideSubmit && (
        <div className="flex items-center gap-3">
          <SubmitButton>{submitLabel ?? t("Save")}</SubmitButton>
          <FormMessage result={shown} />
        </div>
      )}
      {hideSubmit && <FormMessage result={shown} />}
    </form>
  );
}

export function FormMessage({ result }: { result: ActionResult | null }) {
  const t = useAT();
  if (!result) return null;
  return (
    <p role="status" className={clsx("text-sm font-semibold", result.ok ? "text-success" : "text-danger")}>
      {result.message ? t(result.message) : result.ok ? t("Saved.") : t("Something went wrong.")}
    </p>
  );
}

export function SubmitButton({ children, variant = "primary", className }: { children: ReactNode; variant?: "primary" | "danger" | "ghost"; className?: string }) {
  const { pending } = useFormStatus();
  const t = useAT();
  return (
    <button type="submit" disabled={pending} className={btn(variant, className)}>
      {pending ? t("Saving…") : children}
    </button>
  );
}


/** Small form that runs a server action after a confirm() prompt (delete, duplicate…). */
export function ConfirmAction({
  action, fields, label, confirmText, variant = "danger", className,
}: { action: Action; fields: Record<string, string>; label: string; confirmText?: string; variant?: "danger" | "ghost" | "outline"; className?: string }) {
  const t = useAT();
  const [state, formAction] = useActionState(action, null);
  return (
    <form
      action={formAction}
      className={clsx("inline-flex items-center gap-2", className)}
      onSubmit={(e) => {
        if (confirmText !== "" && !window.confirm(t(confirmText ?? "Are you sure? This cannot be undone."))) e.preventDefault();
      }}
    >
      {Object.entries(fields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <button type="submit" className={btn(variant, "h-9 px-3")}>{t(label)}</button>
      {state && !state.ok && <span className="text-xs text-danger">{t(state.message ?? "Something went wrong.")}</span>}
    </form>
  );
}

// ---------------- Fields ----------------

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  const t = useAT();
  return (
    <label className={clsx("block", className)}>
      <span className="mb-1 block text-sm font-semibold text-ink">{t(label)}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-muted">{t(hint)}</span>}
    </label>
  );
}

export function TextInput({ label, name, defaultValue, hint, required, type = "text", dir, placeholder, className, inputMode }: {
  label: string; name: string; defaultValue?: string | number | null; hint?: string; required?: boolean; type?: string; dir?: "ltr" | "rtl" | "auto"; placeholder?: string; className?: string; inputMode?: "numeric" | "decimal" | "tel" | "email" | "url";
}) {
  return (
    <Field label={label} hint={hint} className={className}>
      <input name={name} type={type} defaultValue={defaultValue ?? ""} required={required} dir={dir} placeholder={placeholder} inputMode={inputMode} className={inputCls} />
    </Field>
  );
}

export function TextArea({ label, name, defaultValue, hint, rows = 3, dir, required }: { label: string; name: string; defaultValue?: string | null; hint?: string; rows?: number; dir?: "ltr" | "rtl"; required?: boolean }) {
  return (
    <Field label={label} hint={hint}>
      <textarea name={name} rows={rows} defaultValue={defaultValue ?? ""} dir={dir} required={required} className={clsx(inputCls, "leading-relaxed")} />
    </Field>
  );
}

/** Arabic + English side by side. Field names: `${name}Ar` and `${name}En`. */
export function LocalizedInput({ label, name, values, multiline, rows = 3, hint, required, markdown }: {
  label: string; name: string; values?: { ar?: string | null; en?: string | null }; multiline?: boolean; rows?: number; hint?: string; required?: boolean; markdown?: boolean;
}) {
  const t = useAT();
  return (
    <fieldset className="rounded-md border border-line p-3">
      <legend className="px-1 text-sm font-semibold">{t(label)}</legend>
      <div className="grid gap-3 md:grid-cols-2">
        {(["ar", "en"] as const).map((l) => {
          const fieldName = `${name}${l === "ar" ? "Ar" : "En"}`;
          const dv = values?.[l] ?? "";
          return (
            <div key={l}>
              <span className="mb-1 block text-xs font-semibold text-ink-muted">{t(l === "ar" ? "Arabic" : "English")}</span>
              {markdown ? (
                <MarkdownArea name={fieldName} defaultValue={dv} dir={l === "ar" ? "rtl" : "ltr"} rows={rows} />
              ) : multiline ? (
                <textarea name={fieldName} rows={rows} defaultValue={dv} dir={l === "ar" ? "rtl" : "ltr"} required={required} className={clsx(inputCls, "leading-relaxed")} />
              ) : (
                <input name={fieldName} defaultValue={dv} dir={l === "ar" ? "rtl" : "ltr"} required={required} className={inputCls} />
              )}
            </div>
          );
        })}
      </div>
      {hint && <p className="mt-2 text-xs text-ink-muted">{t(hint)}</p>}
    </fieldset>
  );
}

function MarkdownArea({ name, defaultValue, dir, rows }: { name: string; defaultValue: string; dir: "rtl" | "ltr"; rows: number }) {
  const t = useAT();
  const [value, setValue] = useState(defaultValue);
  const [preview, setPreview] = useState(false);
  return (
    <div>
      <div className="mb-1 flex justify-end">
        <button type="button" onClick={() => setPreview((v) => !v)} className="text-xs font-semibold text-primary">
          {preview ? t("Edit") : t("Preview")}
        </button>
      </div>
      <textarea name={name} rows={rows} value={value} onChange={(e) => setValue(e.target.value)} dir={dir} className={clsx(inputCls, "font-mono leading-relaxed", preview && "hidden")} />
      {preview && <div dir={dir} className="prose-adurio min-h-24 rounded-md border border-line bg-muted/40 p-3 text-sm" dangerouslySetInnerHTML={{ __html: renderMarkdown(value) }} />}
      <p className="mt-1 text-xs text-ink-muted">{t("Formatting: ## heading, **bold**, - list item, [text](https://link)")}</p>
    </div>
  );
}

export function Toggle({ label, name, defaultChecked, hint }: { label: string; name: string; defaultChecked?: boolean; hint?: string }) {
  const t = useAT();
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="peer sr-only" />
      <span className="relative mt-0.5 h-6 w-11 shrink-0 rounded-pill bg-line transition peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 after:absolute after:top-0.5 after:start-0.5 after:size-5 after:rounded-pill after:bg-white after:shadow after:transition peer-checked:after:translate-x-5 rtl:peer-checked:after:-translate-x-5" />
      <span>
        <span className="block text-sm font-semibold">{t(label)}</span>
        {hint && <span className="block text-xs text-ink-muted">{t(hint)}</span>}
      </span>
    </label>
  );
}

export function ColorInput({ label, name, defaultValue, onChange }: { label: string; name: string; defaultValue?: string; onChange?: (v: string) => void }) {
  const [value, setValue] = useState(defaultValue || "#000000");
  const update = (v: string) => {
    setValue(v);
    if (/^#[0-9a-fA-F]{6}$/.test(v)) onChange?.(v);
  };
  return (
    <Field label={label}>
      <div className="flex items-center gap-2">
        <input type="color" value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : "#000000"} onChange={(e) => update(e.target.value)} className="h-10 w-12 cursor-pointer rounded-md border border-line bg-surface p-1" aria-label={label} />
        <input name={name} value={value} onChange={(e) => update(e.target.value)} dir="ltr" pattern="^#[0-9a-fA-F]{6}$" className={clsx(inputCls, "font-mono")} />
      </div>
    </Field>
  );
}

export function Select({ label, name, defaultValue, options, hint }: { label: string; name: string; defaultValue?: string; options: { value: string; label: string }[]; hint?: string }) {
  const t = useAT();
  return (
    <Field label={label} hint={hint}>
      <select name={name} defaultValue={defaultValue} className={inputCls}>
        {options.map((o) => <option key={o.value} value={o.value}>{t(o.label)}</option>)}
      </select>
    </Field>
  );
}

export type UploadResult = { url: string; width?: number; height?: number; blur?: string };

export async function uploadFile(file: File, kind: "image" | "video" | "logo" = "image"): Promise<UploadResult> {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("kind", kind);
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || "Upload failed.");
  return json as UploadResult;
}

/** Single image (or video) with upload, preview, URL paste and remove. Submits the URL under `name`. */
export function ImageInput({ label, name, defaultValue, kind = "image", hint, aspect = "aspect-video", dark }: {
  label: string; name: string; defaultValue?: string | null; kind?: "image" | "video" | "logo"; hint?: string; aspect?: string; dark?: boolean;
}) {
  const t = useAT();
  const id = useId();
  const [url, setUrl] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const onFile = async (f?: File) => {
    if (!f) return;
    setBusy(true);
    setErr("");
    try {
      setUrl((await uploadFile(f, kind)).url);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Field label={label} hint={hint}>
      <div className="flex flex-wrap items-start gap-3">
        <div className={clsx("relative grid w-40 shrink-0 place-items-center overflow-hidden rounded-md border border-dashed border-line", aspect, dark ? "bg-primary-ink" : "bg-muted")}>
          {url ? (
            kind === "video" ? (
              <video src={url} className="size-full object-cover" muted />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={url} alt="" className="size-full object-contain" />
            )
          ) : (
            <span className="p-2 text-center text-xs text-ink-muted">{busy ? t("Uploading…") : "—"}</span>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <label htmlFor={id} className={btn("outline", "cursor-pointer")}>{busy ? t("Uploading…") : url ? t("Replace") : t("Upload")}</label>
            <input id={id} type="file" className="sr-only" accept={kind === "video" ? "video/mp4,video/webm" : kind === "logo" ? "image/svg+xml,image/png,image/webp,image/jpeg" : "image/*"} onChange={(e) => onFile(e.target.files?.[0])} />
            {url && <button type="button" className={btn("ghost")} onClick={() => setUrl("")}>{t("Remove")}</button>}
          </div>
          <input name={name} value={url} onChange={(e) => setUrl(e.target.value)} dir="ltr" placeholder="https://…" className={clsx(inputCls, "text-xs")} />
          {err && <p className="text-xs text-danger">{t(err)}</p>}
        </div>
      </div>
    </Field>
  );
}

// ---------------- Sortable list ----------------

/** Drag-to-reorder list. Calls `onReorder(ids)` after a drop. Keyboard: buttons ↑ ↓. */
export function SortableList<T extends { id: string }>({ items, render, onReorder, className }: {
  items: T[]; render: (item: T) => ReactNode; onReorder: (ids: string[]) => void | Promise<void>; className?: string;
}) {
  const t = useAT();
  const [list, setList] = useState(items);
  const [dragId, setDragId] = useState<string | null>(null);
  const [synced, setSynced] = useState(items);
  if (items !== synced) {
    setSynced(items);
    setList(items);
  }
  const move = (from: number, to: number) => {
    if (to < 0 || to >= list.length || from === to) return;
    const next = [...list];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    setList(next);
    void onReorder(next.map((i) => i.id));
  };
  return (
    <ul className={clsx("space-y-2", className)}>
      {list.map((item, idx) => (
        <li
          key={item.id}
          draggable
          onDragStart={() => setDragId(item.id)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => {
            if (dragId) move(list.findIndex((i) => i.id === dragId), idx);
            setDragId(null);
          }}
          className={clsx("flex items-stretch gap-2 rounded-md border border-line bg-surface", dragId === item.id && "opacity-50")}
        >
          <div className="flex shrink-0 flex-col items-center justify-center gap-0.5 border-e border-line px-1 text-ink-muted" title={t("Drag to reorder")}>
            <button type="button" aria-label="↑" className="rounded px-1 hover:bg-muted" onClick={() => move(idx, idx - 1)}>▲</button>
            <span className="cursor-grab select-none text-xs" aria-hidden>⋮⋮</span>
            <button type="button" aria-label="↓" className="rounded px-1 hover:bg-muted" onClick={() => move(idx, idx + 1)}>▼</button>
          </div>
          <div className="min-w-0 flex-1 p-3">{render(item)}</div>
        </li>
      ))}
    </ul>
  );
}

// ---------------- Layout bits ----------------

export function Card({ title, children, actions, className }: { title?: string; children: ReactNode; actions?: ReactNode; className?: string }) {
  const t = useAT();
  return (
    <section className={clsx("rounded-card border border-line bg-surface p-4 sm:p-6", className)}>
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          {title && <h2 className="text-lg font-bold">{t(title)}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function Details({ summary, children, defaultOpen }: { summary: ReactNode; children: ReactNode; defaultOpen?: boolean }) {
  return (
    <details open={defaultOpen} className="group">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2">
        <span className="min-w-0 flex-1">{summary}</span>
        <span className="text-ink-muted transition group-open:rotate-180" aria-hidden>▾</span>
      </summary>
      <div className="mt-4">{children}</div>
    </details>
  );
}
