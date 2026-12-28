"use server";

import { db } from "@/lib/db";
import { adminMutation } from "@/admin/server";
import type { ActionResult } from "@/admin/types";
import { bool, loc, str, url } from "@/admin/form";
import { toSlug } from "@/lib/blog-file";

const list = (fd: FormData, k: string) => [...new Set(fd.getAll(k).map((v) => String(v).slice(0, 200)).filter(Boolean))].slice(0, 24);

export async function saveBlogPostAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return adminMutation({ action: "save", entity: "blog" }, async () => {
    const id = str(fd, "id");
    const text = { ...loc(fd, "title", 200), ...loc(fd, "body", 100_000) };
    const done = (l: "Ar" | "En") => !!(text[`title${l}`] && text[`body${l}`]);
    const half = (l: "Ar" | "En") => !done(l) && !!(text[`title${l}`] || text[`body${l}`]);
    const published = bool(fd, "published");
    if (!text.titleAr && !text.titleEn) return { ok: false, message: "Write the article's title first." };
    if (published && ((!done("Ar") && !done("En")) || half("Ar") || half("En"))) return { ok: false, message: "To publish, each language you use needs a title and a text." };
    const day = str(fd, "date", 10);
    const date = /^\d{4}-\d{2}-\d{2}$/.test(day) ? new Date(`${day}T09:00:00Z`) : new Date();
    if (Number.isNaN(date.getTime())) return { ok: false, message: "Please check the highlighted fields." };
    const slug = toSlug(str(fd, "slug", 200)) || toSlug(text.titleEn) || `article-${Date.now().toString(36)}`;
    const taken = await db.blogPost.findUnique({ where: { slug }, select: { id: true } });
    if (taken && taken.id !== id) return { ok: false, message: "Another article already uses this link. Change the link and save again." };
    const data = {
      slug, titleAr: text.titleAr, titleEn: text.titleEn, bodyAr: text.bodyAr, bodyEn: text.bodyEn,
      ...loc(fd, "excerpt", 400), ...loc(fd, "seoTitle", 200),
      cover: url(fd, "cover") || null, products: list(fd, "products"), recipes: list(fd, "recipes"), published, publishedAt: date,
    };
    const post = id ? await db.blogPost.update({ where: { id }, data }) : await db.blogPost.create({ data });
    return { id: post.id, summary: post.titleAr || post.titleEn, message: published ? "Saved. The article is live on the site." : "Saved as a draft." };
  });
}

export async function deleteBlogPostAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return adminMutation({ action: "delete", entity: "blog" }, async () => {
    const id = str(fd, "id");
    const post = await db.blogPost.delete({ where: { id } });
    return { id, summary: post.titleAr || post.titleEn, message: "Deleted." };
  });
}
