"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ActionForm, inputCls } from "@/admin/ui";
import { useAT } from "@/admin/client-i18n";
import { savePricesAction } from "@/app/admin/_actions/products";

type Row = { id: string; productId: string; product: string; line: string; color: string; active: boolean; labelAr: string; labelEn: string; sku: string; price: string };

export function PriceTable({ rows }: { rows: Row[] }) {
  const t = useAT();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [onlyEmpty, setOnlyEmpty] = useState(false);
  const visible = (r: Row) => (!q || (r.product + r.line + r.sku).toLowerCase().includes(q.toLowerCase())) && (!onlyEmpty || !r.price);
  return (
    <ActionForm action={savePricesAction} onSuccess={() => router.refresh()}>
      <div className="flex flex-wrap items-center gap-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Search…")} className={`${inputCls} max-w-xs`} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={onlyEmpty} onChange={(e) => setOnlyEmpty(e.target.checked)} /> {t("No price")}
        </label>
      </div>
      <div className="overflow-x-auto rounded-card border border-line bg-surface">
        <table className="w-full min-w-[46rem] text-sm">
          <thead className="bg-muted text-start text-xs text-ink-muted">
            <tr>
              <th className="p-2 text-start">{t("Products")}</th>
              <th className="p-2 text-start">{t("Size")} ({t("Arabic")})</th>
              <th className="p-2 text-start">{t("Size")} ({t("English")})</th>
              <th className="p-2 text-start">{t("SKU")}</th>
              <th className="p-2 text-start">{t("Price (EGP)")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              // Hidden rows stay in the form so their values are still submitted unchanged.
              <tr key={r.id} className={visible(r) ? "border-t border-line" : "hidden"}>
                <td className="p-2">
                  <span className="me-2 inline-block size-3 rounded-pill align-middle" style={{ background: r.color }} />
                  <Link href={`/admin/products/${r.productId}`} className={`font-semibold hover:text-primary ${r.active ? "" : "text-ink-muted line-through"}`}>{r.product}</Link>
                  <span className="block text-xs text-ink-muted">{r.line}</span>
                </td>
                <td className="p-2"><input name={`labelAr_${r.id}`} defaultValue={r.labelAr} dir="rtl" className={inputCls} /></td>
                <td className="p-2"><input name={`labelEn_${r.id}`} defaultValue={r.labelEn} dir="ltr" className={inputCls} /></td>
                <td className="p-2"><input name={`sku_${r.id}`} defaultValue={r.sku} dir="ltr" className={`${inputCls} w-28`} /></td>
                <td className="p-2"><input name={`price_${r.id}`} defaultValue={r.price} dir="ltr" inputMode="decimal" placeholder="—" className={`${inputCls} w-28 font-semibold`} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ActionForm>
  );
}
