import Link from "next/link";
import { clsx } from "clsx";
import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAT } from "@/admin/i18n";
import { PageHeader } from "@/admin/PageHeader";
import { Details } from "@/admin/ui";
import { btn } from "@/admin/styles";
import { telLink, toIntlEgypt, whatsappLink } from "@/lib/whatsapp";
import { InboxItemForm } from "./InboxItemForm";
import { STATUS_OPTIONS } from "./status";
import type { InquiryStatus, Prisma } from "@/generated/prisma/client";

export const metadata = { title: "Inbox" };

type Tab = "orders" | "wholesale" | "contact";
const TABS: { key: Tab; label: string }[] = [
  { key: "orders", label: "Orders" },
  { key: "wholesale", label: "Wholesale requests" },
  { key: "contact", label: "Messages" },
];
const fmt = (d: Date) => d.toLocaleString("en-GB", { timeZone: "Africa/Cairo", dateStyle: "medium", timeStyle: "short" });
const statusColor: Record<string, string> = {
  NEW: "bg-secondary text-white", CONTACTED: "bg-accent-soft text-ink", CONFIRMED: "bg-primary-soft text-primary-ink",
  DELIVERED: "bg-primary text-on-primary", CANCELLED: "bg-muted text-ink-muted",
};

export default async function InboxPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const admin = await requireAdmin();
  const t = await getAT();
  const sp = await searchParams;
  const tab: Tab = (TABS.find((x) => x.key === sp.tab)?.key) ?? "orders";
  const status = STATUS_OPTIONS.some((o) => o.value === sp.status) ? (sp.status as InquiryStatus) : undefined;
  const q = (sp.q ?? "").trim().slice(0, 100);
  const [cOrders, cWholesale, cContact] = await Promise.all([
    db.order.count({ where: { status: "NEW" } }), db.wholesaleRequest.count({ where: { status: "NEW" } }), db.contactMessage.count({ where: { status: "NEW" } }),
  ]);
  const counts: Record<Tab, number> = { orders: cOrders, wholesale: cWholesale, contact: cContact };
  const ci = { contains: q, mode: "insensitive" as const };

  let list: ReactNode;
  if (tab === "orders") {
    const where: Prisma.OrderWhereInput = { ...(status && { status }), ...(q && { OR: [{ ref: ci }, { name: ci }, { phone: ci }, { governorate: ci }, { city: ci }] }) };
    const rows = await db.order.findMany({ where, include: { items: true }, orderBy: { createdAt: "desc" }, take: 200 });
    list = rows.map((o) => (
      <Item key={o.id} status={o.status} title={`${o.ref} · ${o.name}`} meta={`${o.governorate}${o.city ? ` / ${o.city}` : ""} · ${fmt(o.createdAt)}`} t={t}>
        <Contact phone={o.phone} t={t} text={`${o.ref}`} />
        <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
          <Row k={t("Phone")} v={<span dir="ltr">{o.phone}</span>} />
          <Row k={t("Customer type")} v={t(o.customerType === "CAFE" ? "Café / business" : "Home")} />
          <Row k={t("Address")} v={[o.governorate, o.city, o.address].filter(Boolean).join("، ")} />
          <Row k={t("Language")} v={o.locale} />
          {o.notes && <Row k={t("Customer notes")} v={o.notes} />}
          {o.referrer && <Row k={t("Came from")} v={<span dir="ltr">{o.referrer}</span>} />}
          {o.utm && <Row k="UTM" v={<span dir="ltr" className="font-mono text-xs">{JSON.stringify(o.utm)}</span>} />}
        </dl>
        <table className="w-full text-sm">
          <thead className="text-xs text-ink-muted"><tr><th className="py-1 text-start">{t("Product")}</th><th className="text-start">{t("Size")}</th><th className="text-start">{t("Qty")}</th><th className="text-start">{t("Unit price")}</th></tr></thead>
          <tbody>{o.items.map((i) => <tr key={i.id} className="border-t border-line"><td className="py-1">{i.name}</td><td>{i.size || "—"}</td><td>{i.qty}</td><td>{i.unitPrice ? `${Number(i.unitPrice)} EGP` : "—"}</td></tr>)}</tbody>
        </table>
        {o.total && <p className="text-sm font-bold">{t("Estimated total")}: {Number(o.total)} EGP</p>}
        <InboxItemForm type="orders" id={o.id} status={o.status} adminNotes={o.adminNotes} canDelete={admin.role === "OWNER"} />
      </Item>
    ));
  } else if (tab === "wholesale") {
    const where: Prisma.WholesaleRequestWhereInput = { ...(status && { status }), ...(q && { OR: [{ ref: ci }, { businessName: ci }, { contactPerson: ci }, { phone: ci }, { governorate: ci }] }) };
    const rows = await db.wholesaleRequest.findMany({ where, orderBy: { createdAt: "desc" }, take: 200 });
    list = rows.map((w) => (
      <Item key={w.id} status={w.status} title={`${w.ref} · ${w.businessName}`} meta={`${w.businessType} · ${w.governorate} · ${fmt(w.createdAt)}`} t={t}>
        <Contact phone={w.phone} t={t} text={w.ref} />
        <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
          <Row k={t("Contact person")} v={w.contactPerson} />
          <Row k={t("Phone")} v={<span dir="ltr">{w.phone}</span>} />
          <Row k={t("Products of interest")} v={w.productsOfInterest || "—"} />
          <Row k={t("Monthly quantity")} v={w.monthlyQuantity || "—"} />
          {w.notes && <Row k={t("Customer notes")} v={w.notes} />}
          {w.utm && <Row k="UTM" v={<span dir="ltr" className="font-mono text-xs">{JSON.stringify(w.utm)}</span>} />}
        </dl>
        <InboxItemForm type="wholesale" id={w.id} status={w.status} adminNotes={w.adminNotes} canDelete={admin.role === "OWNER"} />
      </Item>
    ));
  } else {
    const where: Prisma.ContactMessageWhereInput = { ...(status && { status }), ...(q && { OR: [{ name: ci }, { phone: ci }, { email: ci }, { message: ci }] }) };
    const rows = await db.contactMessage.findMany({ where, orderBy: { createdAt: "desc" }, take: 200 });
    list = rows.map((m) => (
      <Item key={m.id} status={m.status} title={m.name} meta={`${m.message.slice(0, 80)} · ${fmt(m.createdAt)}`} t={t}>
        {m.phone && <Contact phone={m.phone} t={t} />}
        <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
          {m.phone && <Row k={t("Phone")} v={<span dir="ltr">{m.phone}</span>} />}
          {m.email && <Row k={t("Email")} v={<a dir="ltr" className="text-primary underline" href={`mailto:${m.email}`}>{m.email}</a>} />}
        </dl>
        <p className="rounded-md bg-muted p-3 text-sm whitespace-pre-wrap">{m.message}</p>
        <InboxItemForm type="contact" id={m.id} status={m.status} adminNotes={m.adminNotes} canDelete={admin.role === "OWNER"} />
      </Item>
    ));
  }
  const empty = Array.isArray(list) && list.length === 0;

  return (
    <div className="max-w-5xl">
      <PageHeader title={t("Inbox")} actions={<a href={`/api/admin/export?type=${tab}`} className={btn("outline")}>{t("Export CSV")}</a>} />
      <nav className="mb-4 flex flex-wrap gap-2">
        {TABS.map((x) => (
          <Link key={x.key} href={`/admin/inbox?tab=${x.key}`} className={clsx("rounded-pill border px-4 py-1.5 text-sm font-semibold", x.key === tab ? "border-primary bg-primary text-on-primary" : "border-line bg-surface hover:bg-muted")}>
            {t(x.label)}{counts[x.key] > 0 && <span className="ms-2 rounded-pill bg-secondary px-1.5 text-xs text-white">{counts[x.key]}</span>}
          </Link>
        ))}
      </nav>
      <form className="mb-4 flex flex-wrap gap-2" action="/admin/inbox">
        <input type="hidden" name="tab" value={tab} />
        <input name="q" defaultValue={q} placeholder={t("Search name, phone, reference…")} className="h-10 min-w-56 flex-1 rounded-md border border-line bg-surface px-3 text-sm" />
        <select name="status" defaultValue={status ?? ""} className="h-10 rounded-md border border-line bg-surface px-3 text-sm">
          <option value="">{t("All statuses")}</option>
          {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{t(o.label)}</option>)}
        </select>
        <button className={btn("primary")}>{t("Filter")}</button>
      </form>
      {empty ? <p className="text-sm text-ink-muted">{t("Nothing here yet.")}</p> : <ul className="space-y-2">{list}</ul>}
    </div>
  );
}

function Item({ status, title, meta, children, t }: { status: string; title: string; meta: string; children: ReactNode; t: (k: string) => string }) {
  return (
    <li className={clsx("rounded-card border bg-surface p-3", status === "NEW" ? "border-secondary/50" : "border-line")}>
      <Details summary={
        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <span className={clsx("rounded-pill px-2 py-0.5 text-xs font-bold", statusColor[status])}>{t(STATUS_OPTIONS.find((o) => o.value === status)?.label ?? status)}</span>
          <span className="truncate font-semibold">{title}</span>
          <span className="w-full truncate text-xs text-ink-muted">{meta}</span>
        </span>
      }>
        <div className="space-y-4">{children}</div>
      </Details>
    </li>
  );
}

function Row({ k, v }: { k: string; v: ReactNode }) {
  return <div className="flex gap-2"><dt className="shrink-0 text-ink-muted">{k}:</dt><dd className="min-w-0 break-words">{v}</dd></div>;
}

function Contact({ phone, t, text }: { phone: string; t: (k: string) => string; text?: string }) {
  const wa = whatsappLink(toIntlEgypt(phone), text);
  return (
    <div className="flex flex-wrap gap-2">
      {wa && <a href={wa} target="_blank" rel="noopener" className="inline-flex h-9 items-center rounded-md bg-whatsapp px-3 text-sm font-semibold text-white">{t("WhatsApp")}</a>}
      <a href={telLink(phone)} className={btn("outline", "h-9")}>{t("Call")}</a>
    </div>
  );
}
