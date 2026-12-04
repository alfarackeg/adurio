"use server";

import { db } from "@/lib/db";
import { adminMutation } from "@/admin/server";
import type { ActionResult } from "@/admin/types";
import { bool, str } from "@/admin/form";

const PAGES = ["about", "shipping", "returns", "privacy", "terms"];

export async function savePageAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const slug = str(fd, "slug");
  if (!PAGES.includes(slug)) return { ok: false };
  return adminMutation({ action: "save", entity: "page" }, async () => {
    const data = {
      titleAr: str(fd, "titleAr", 200), titleEn: str(fd, "titleEn", 200),
      bodyAr: str(fd, "bodyAr", 50000), bodyEn: str(fd, "bodyEn", 50000),
      seoDescAr: str(fd, "seoDescAr", 400), seoDescEn: str(fd, "seoDescEn", 400),
      isDraft: bool(fd, "isDraft"),
    };
    if (!data.titleAr || !data.titleEn) return { ok: false, message: "Please check the highlighted fields." };
    await db.page.upsert({ where: { slug }, update: data, create: { slug, ...data } });
    return { id: slug, summary: data.titleAr };
  });
}
