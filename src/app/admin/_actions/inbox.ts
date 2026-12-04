"use server";

import { db } from "@/lib/db";
import { adminMutation } from "@/admin/server";
import type { ActionResult } from "@/admin/types";
import { str } from "@/admin/form";

const STATUSES = ["NEW", "CONTACTED", "CONFIRMED", "DELIVERED", "CANCELLED"] as const;
type Status = (typeof STATUSES)[number];

export async function updateInboxAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const type = str(fd, "type");
  return adminMutation({ action: "update", entity: `inbox:${type}` }, async () => {
    const id = str(fd, "id");
    const s = str(fd, "status") as Status;
    const data = { status: STATUSES.includes(s) ? s : "NEW", adminNotes: str(fd, "adminNotes", 5000) } as const;
    if (type === "orders") { const o = await db.order.update({ where: { id }, data }); return { id, summary: `${o.ref} → ${data.status}` }; }
    if (type === "wholesale") { const o = await db.wholesaleRequest.update({ where: { id }, data }); return { id, summary: `${o.ref} → ${data.status}` }; }
    if (type === "contact") { const o = await db.contactMessage.update({ where: { id }, data }); return { id, summary: `${o.name} → ${data.status}` }; }
    return { ok: false };
  });
}

export async function deleteInboxAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const type = str(fd, "type");
  return adminMutation({ role: "OWNER", action: "delete", entity: `inbox:${type}` }, async () => {
    const id = str(fd, "id");
    if (type === "orders") { const o = await db.order.delete({ where: { id } }); return { id, summary: o.ref, message: "Deleted." }; }
    if (type === "wholesale") { const o = await db.wholesaleRequest.delete({ where: { id } }); return { id, summary: o.ref, message: "Deleted." }; }
    if (type === "contact") { const o = await db.contactMessage.delete({ where: { id } }); return { id, summary: o.name, message: "Deleted." }; }
    return { ok: false };
  });
}
