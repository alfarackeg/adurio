import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

const cell = (v: unknown) => {
  let s = v == null ? "" : v instanceof Date ? v.toISOString() : typeof v === "object" ? JSON.stringify(v) : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // avoid spreadsheet formula injection
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const toCsv = (rows: Record<string, unknown>[]) => {
  if (!rows.length) return "";
  const keys = Object.keys(rows[0]);
  return [keys.join(","), ...rows.map((r) => keys.map((k) => cell(r[k])).join(","))].join("\r\n");
};

export async function GET(req: NextRequest) {
  const admin = await getSession();
  if (!admin || admin.mustChangePassword) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const type = req.nextUrl.searchParams.get("type");
  let rows: Record<string, unknown>[] = [];

  if (type === "orders") {
    const orders = await db.order.findMany({ include: { items: true }, orderBy: { createdAt: "desc" } });
    rows = orders.map((o) => ({
      ref: o.ref, date: o.createdAt, status: o.status, name: o.name, phone: o.phone, governorate: o.governorate, city: o.city, address: o.address,
      customerType: o.customerType, items: o.items.map((i) => `${i.name}${i.size ? ` (${i.size})` : ""} x${i.qty}`).join(" | "),
      total: o.total == null ? "" : Number(o.total), notes: o.notes, adminNotes: o.adminNotes, locale: o.locale, referrer: o.referrer, utm: o.utm,
    }));
  } else if (type === "wholesale") {
    const list = await db.wholesaleRequest.findMany({ orderBy: { createdAt: "desc" } });
    rows = list.map(({ id: _id, updatedAt: _u, ...w }) => ({ ...w }));
  } else if (type === "contact") {
    const list = await db.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
    rows = list.map(({ id: _id, updatedAt: _u, ...m }) => ({ ...m }));
  } else if (type === "subscribers") {
    const list = await db.subscriber.findMany({ orderBy: { createdAt: "desc" } });
    rows = list.map(({ id: _id, ...s }) => ({ ...s }));
  } else {
    return NextResponse.json({ error: "Unknown type" }, { status: 400 });
  }

  const date = new Date().toISOString().slice(0, 10);
  // BOM so Excel opens Arabic text correctly.
  return new NextResponse("﻿" + toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="adurio-${type}-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
