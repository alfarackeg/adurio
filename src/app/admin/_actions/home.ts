"use server";

import { db } from "@/lib/db";
import { adminMutation } from "@/admin/server";
import { HOME_SECTIONS } from "@/lib/catalog";
import type { ActionResult } from "@/admin/types";

export async function setSectionEnabled(key: string, enabled: boolean): Promise<ActionResult> {
  if (!(HOME_SECTIONS as readonly string[]).includes(key)) return { ok: false };
  return adminMutation({ action: enabled ? "show" : "hide", entity: "homeSection" }, async () => {
    await db.homeSection.upsert({ where: { key }, update: { enabled }, create: { key, enabled, sortOrder: HOME_SECTIONS.indexOf(key as never) } });
    return { id: key };
  });
}

export async function reorderSections(keys: string[]): Promise<ActionResult> {
  return adminMutation({ action: "reorder", entity: "homeSection" }, async () => {
    const valid = keys.filter((k) => (HOME_SECTIONS as readonly string[]).includes(k));
    await db.$transaction(valid.map((key, i) => db.homeSection.upsert({ where: { key }, update: { sortOrder: i }, create: { key, sortOrder: i } })));
    return { message: "Order saved." };
  });
}
