"use server";

import { db } from "@/lib/db";
import { collections, type CollectionKey, type FieldDef } from "@/admin/collections";
import { adminMutation } from "@/admin/server";
import type { ActionResult } from "@/admin/types";
import { bool, color, int, slugify, str } from "@/admin/form";

// Prisma delegates share the same CRUD signatures; narrow typing per model is not needed here.
type Delegate = {
  create: (a: { data: Record<string, unknown> }) => Promise<{ id: string }>;
  update: (a: { where: { id: string }; data: Record<string, unknown> }) => Promise<{ id: string }>;
  delete: (a: { where: { id: string } }) => Promise<unknown>;
  count: () => Promise<number>;
};
const delegate = (key: CollectionKey) => (db as unknown as Record<string, Delegate>)[collections[key].model];

function parse(fields: FieldDef[], fd: FormData): { data: Record<string, unknown>; missing: boolean } {
  const data: Record<string, unknown> = {};
  let missing = false;
  for (const f of fields) {
    switch (f.type) {
      case "localized":
      case "localizedMultiline":
      case "localizedMarkdown": {
        const ar = str(fd, `${f.name}Ar`), en = str(fd, `${f.name}En`);
        if (f.required && !ar && !en) missing = true;
        data[`${f.name}Ar`] = ar || en;
        data[`${f.name}En`] = en || ar;
        break;
      }
      case "number": {
        let n = int(fd, f.name);
        if (n !== null) n = Math.min(f.max ?? n, Math.max(f.min ?? n, n));
        data[f.name] = n;
        break;
      }
      case "toggle":
        data[f.name] = bool(fd, f.name);
        break;
      case "color":
        data[f.name] = color(fd, f.name, f.default ?? "#0E7C4A");
        break;
      case "image":
      case "video":
        data[f.name] = str(fd, f.name, 2000) || null;
        break;
      case "select": {
        const v = str(fd, f.name);
        data[f.name] = f.options.some((o) => o.value === v) ? v : (f.default ?? f.options[0].value);
        break;
      }
      default: {
        let v = str(fd, f.name);
        if (f.name === "slug") v = slugify(v);
        if (f.type === "url" && v && !/^(https?:\/\/|\/)/i.test(v)) v = "";
        if (f.required && !v) missing = true;
        data[f.name] = v;
      }
    }
  }
  return { data, missing };
}

export async function saveCollectionItem(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const key = str(fd, "_collection") as CollectionKey;
  const def = collections[key];
  if (!def) return { ok: false };
  return adminMutation({ action: "save", entity: key }, async () => {
    const { data, missing } = parse(def.fields, fd);
    if (missing) return { ok: false, message: "Please check the highlighted fields." };
    // Nullable columns that are required in the DB: store empty strings instead of null.
    if (def.model === "video" && !data.url) return { ok: false, message: "Please check the highlighted fields." };
    if (def.model === "socialImage" && !data.url) return { ok: false, message: "Please check the highlighted fields." };
    if (def.model === "bundleTier" && (!data.minItems || !data.percentOff)) return { ok: false, message: "Please check the highlighted fields." };
    const id = str(fd, "id");
    const d = delegate(key);
    const saved = id ? await d.update({ where: { id }, data }) : await d.create({ data: def.sortable ? { ...data, sortOrder: await d.count() } : data });
    return { id: saved.id, summary: String(data[`${def.titleField}Ar`] ?? data[def.titleField] ?? "") };
  });
}

export async function deleteCollectionItem(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const key = str(fd, "_collection") as CollectionKey;
  if (!collections[key]) return { ok: false };
  return adminMutation({ action: "delete", entity: key }, async () => {
    const id = str(fd, "id");
    await delegate(key).delete({ where: { id } });
    return { id, message: "Deleted." };
  });
}

export async function reorderCollection(key: CollectionKey, ids: string[]): Promise<ActionResult> {
  if (!collections[key]) return { ok: false };
  return adminMutation({ action: "reorder", entity: key }, async () => {
    const d = delegate(key);
    await db.$transaction(ids.slice(0, 500).map((id, i) => d.update({ where: { id }, data: { sortOrder: i } }) as never));
    return { message: "Order saved." };
  });
}
