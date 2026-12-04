"use server";

import { db } from "@/lib/db";
import { adminMutation } from "@/admin/server";
import type { ActionResult } from "@/admin/types";
import { bool, color, loc, slugify, str } from "@/admin/form";

export async function saveCategoryAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return adminMutation({ action: "save", entity: "category" }, async () => {
    const id = str(fd, "id");
    const nameAr = str(fd, "nameAr", 120), nameEn = str(fd, "nameEn", 120);
    const slug = slugify(str(fd, "slug") || nameEn);
    if (!nameAr || !nameEn || !slug) return { ok: false, message: "Please check the highlighted fields." };
    const data = {
      slug, nameAr, nameEn, ...loc(fd, "blurb", 300), ...loc(fd, "intro", 3000), ...loc(fd, "seoTitle", 200), ...loc(fd, "seoDesc", 400),
      image: str(fd, "image", 2000) || null, color: color(fd, "color"), active: bool(fd, "active"),
    };
    const c = id ? await db.category.update({ where: { id }, data }) : await db.category.create({ data: { ...data, sortOrder: await db.category.count() } });
    return { id: c.id, summary: nameAr };
  });
}

export async function deleteCategoryAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const id = str(fd, "id");
  if ((await db.product.count({ where: { categoryId: id } })) > 0) return { ok: false, message: "Move or delete this line's products first." };
  return adminMutation({ action: "delete", entity: "category" }, async () => {
    await db.category.delete({ where: { id } });
    return { id, message: "Deleted." };
  });
}

export async function reorderCategories(ids: string[]): Promise<ActionResult> {
  return adminMutation({ action: "reorder", entity: "category" }, async () => {
    await db.$transaction(ids.map((id, i) => db.category.update({ where: { id }, data: { sortOrder: i } })));
    return { message: "Order saved." };
  });
}
