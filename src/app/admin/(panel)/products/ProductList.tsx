"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConfirmAction, SortableList, btn } from "@/admin/ui";
import { useAT, useAdminLocale } from "@/admin/client-i18n";
import { deleteProductAction, duplicateProductAction, reorderProducts, toggleProductFlag } from "@/app/admin/_actions/products";

type Row = { id: string; nameAr: string; nameEn: string; slug: string; line: string; lineName: string; lineNameEn: string; color: string; image: string | null; active: boolean; featured: boolean; prices: (number | null)[] };

export function ProductList({ rows, sortable }: { rows: Row[]; sortable: boolean }) {
  const t = useAT();
  const locale = useAdminLocale();
  const router = useRouter();
  const [flags, setFlags] = useState(() => Object.fromEntries(rows.map((r) => [r.id, { active: r.active, featured: r.featured }])));

  const flip = async (id: string, flag: "active" | "featured") => {
    const value = !flags[id][flag];
    setFlags((f) => ({ ...f, [id]: { ...f[id], [flag]: value } }));
    await toggleProductFlag(id, flag, value);
  };

  const render = (r: Row) => {
    const f = flags[r.id] ?? r;
    const priced = r.prices.filter((p) => p !== null) as number[];
    return (
      <div className="flex flex-wrap items-center gap-3">
        <div className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-md" style={{ background: `${r.color}22` }}>
          {r.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={r.image} alt="" className="size-12 object-contain p-0.5" />
          ) : (
            <span className="size-5 rounded-pill" style={{ background: r.color }} />
          )}
        </div>
        <div className="min-w-40 flex-1">
          <Link href={`/admin/products/${r.id}`} className="font-bold hover:text-primary">{locale === "ar" ? r.nameAr : r.nameEn}</Link>
          <p className="text-xs text-ink-muted">
            {locale === "ar" ? r.lineName : r.lineNameEn} · <span dir="ltr">{r.slug}</span> ·{" "}
            {!r.image && <strong className="text-danger">{t("No photo, not shown on the site")} · </strong>}
            {priced.length ? priced.map((p) => p.toLocaleString()).join(" / ") : t("No price")}
          </p>
        </div>
        <button type="button" onClick={() => flip(r.id, "active")} className={btn(f.active ? "outline" : "ghost", "h-8 px-3 text-xs")}>
          {f.active ? "● " + t("Active") : "○ " + t("Hidden")}
        </button>
        <button type="button" onClick={() => flip(r.id, "featured")} className={btn(f.featured ? "outline" : "ghost", "h-8 px-3 text-xs")}>
          {f.featured ? "★ " : "☆ "}{t("Featured")}
        </button>
        <Link href={`/admin/products/${r.id}`} className={btn("outline", "h-8 px-3 text-xs")}>{t("Edit")}</Link>
        <ConfirmAction action={async (p, fd) => { const res = await duplicateProductAction(p, fd); if (res.ok && res.id) router.push(`/admin/products/${res.id}`); return res; }} fields={{ id: r.id }} label="Duplicate" variant="ghost" confirmText="" />
        <ConfirmAction action={async (p, fd) => { const res = await deleteProductAction(p, fd); if (res.ok) router.refresh(); return res; }} fields={{ id: r.id }} label="Delete" />
      </div>
    );
  };

  if (!rows.length) return <p className="text-sm text-ink-muted">{t("No items yet.")}</p>;
  return sortable ? (
    <>
      <p className="mb-2 text-xs text-ink-muted">{t("Drag to reorder")}</p>
      <SortableList items={rows} render={render} onReorder={async (ids) => { await reorderProducts(ids); }} />
    </>
  ) : (
    <ul className="space-y-2">
      {rows.map((r) => <li key={r.id} className="rounded-md border border-line bg-surface p-3">{render(r)}</li>)}
    </ul>
  );
}
