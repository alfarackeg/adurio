"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { adminMutation } from "@/admin/server";
import type { ActionResult } from "@/admin/types";
import { bool, color, loc, price, slugify, str, url } from "@/admin/form";

const variantSchema = z.object({
  id: z.string().optional(),
  labelAr: z.string().max(100).default(""),
  labelEn: z.string().max(100).default(""),
  price: z.union([z.string(), z.number(), z.null()]).optional(),
  sku: z.string().max(60).default(""),
});
const imageSchema = z.object({
  url: z.string().min(1).max(2000),
  altAr: z.string().max(300).default(""),
  altEn: z.string().max(300).default(""),
  kind: z.enum(["CUTOUT", "LIFESTYLE"]).default("CUTOUT"),
  isMain: z.boolean().default(false),
  width: z.number().int().nullable().optional(),
  height: z.number().int().nullable().optional(),
  blur: z.string().max(4000).nullable().optional(),
});

function parseJson<T>(raw: string, schema: z.ZodType<T>): T[] {
  try {
    const arr = JSON.parse(raw || "[]");
    return Array.isArray(arr) ? arr.map((x) => schema.safeParse(x)).filter((r) => r.success).map((r) => r.data as T) : [];
  } catch {
    return [];
  }
}

export async function saveProductAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return adminMutation({ action: "save", entity: "product" }, async () => {
    const id = str(fd, "id");
    const nameEn = str(fd, "nameEn", 200);
    const nameAr = str(fd, "nameAr", 200);
    const categoryId = str(fd, "categoryId");
    const slug = slugify(str(fd, "slug") || nameEn);
    if (!nameAr || !nameEn || !categoryId || !slug) return { ok: false, message: "Please check the highlighted fields." };

    const variants = parseJson(str(fd, "variants", 50000), variantSchema).slice(0, 30);
    const images = parseJson(str(fd, "images", 200000), imageSchema).slice(0, 40);
    if (images.length && !images.some((i) => i.isMain)) images[0].isMain = true;
    const tastes = fd.getAll("tastes").map(String).slice(0, 20);
    const pairs = fd.getAll("pairsWith").map(String).filter((x) => x !== id).slice(0, 30);

    const data = {
      categoryId, slug, nameAr, nameEn,
      brandColor: color(fd, "brandColor"),
      ...loc(fd, "description", 5000),
      ...loc(fd, "bestUsedIn", 1000),
      ...loc(fd, "seoTitle", 200),
      ...loc(fd, "seoDesc", 400),
      featured: bool(fd, "featured"),
      active: bool(fd, "active"),
      sugarFree: bool(fd, "sugarFree"),
      amazonUrl: url(fd, "amazonUrl") || null,
    };

    const productId = await db.$transaction(async (tx) => {
      const p = id
        ? await tx.product.update({ where: { id }, data: { ...data, tasteGroups: { set: tastes.map((slug) => ({ slug })) }, pairsWith: { set: pairs.map((x) => ({ id: x })) } } })
        : await tx.product.create({
            data: { ...data, sortOrder: await tx.product.count({ where: { categoryId } }), tasteGroups: { connect: tastes.map((slug) => ({ slug })) }, pairsWith: { connect: pairs.map((x) => ({ id: x })) } },
          });
      // Variants: update kept ones, create new ones, delete removed ones.
      const keep = variants.filter((v) => v.id).map((v) => v.id!);
      await tx.productVariant.deleteMany({ where: { productId: p.id, id: { notIn: keep } } });
      for (const [i, v] of (variants.length ? variants : [{ labelAr: "", labelEn: "", sku: "", price: null }]).entries()) {
        const vd = { labelAr: v.labelAr.trim(), labelEn: v.labelEn.trim(), sku: v.sku.trim(), price: price(v.price), sortOrder: i };
        if (v.id && keep.includes(v.id)) await tx.productVariant.update({ where: { id: v.id }, data: vd });
        else await tx.productVariant.create({ data: { ...vd, productId: p.id } });
      }
      await tx.productImage.deleteMany({ where: { productId: p.id } });
      if (images.length) await tx.productImage.createMany({ data: images.map((im, i) => ({ ...im, productId: p.id, sortOrder: i, width: im.width ?? null, height: im.height ?? null, blur: im.blur ?? null })) });
      return p.id;
    });
    return { id: productId, summary: nameAr, message: "Product saved." };
  });
}

export async function deleteProductAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return adminMutation({ action: "delete", entity: "product" }, async () => {
    const id = str(fd, "id");
    const p = await db.product.delete({ where: { id } });
    return { id, summary: p.nameAr, message: "Deleted." };
  });
}

export async function duplicateProductAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return adminMutation({ action: "duplicate", entity: "product" }, async () => {
    const src = await db.product.findUniqueOrThrow({ where: { id: str(fd, "id") }, include: { variants: true, images: true, tasteGroups: true } });
    let slug = `${src.slug}-copy`;
    for (let n = 2; await db.product.findFirst({ where: { categoryId: src.categoryId, slug } }); n++) slug = `${src.slug}-copy-${n}`;
    const { id: _id, createdAt: _c, updatedAt: _u, variants, images, tasteGroups, ...rest } = src;
    const copy = await db.product.create({
      data: {
        ...rest, slug, nameAr: `${src.nameAr} (نسخة)`, nameEn: `${src.nameEn} (copy)`, active: false, featured: false, sortOrder: src.sortOrder + 1,
        tasteGroups: { connect: tasteGroups.map((t) => ({ id: t.id })) },
        variants: { create: variants.map(({ labelAr, labelEn, price, sku, sortOrder }) => ({ labelAr, labelEn, price, sku, sortOrder })) },
        images: { create: images.map(({ url, altAr, altEn, kind, isMain, width, height, blur, sortOrder }) => ({ url, altAr, altEn, kind, isMain, width, height, blur, sortOrder })) },
      },
    });
    return { id: copy.id, summary: copy.nameAr };
  });
}

export async function toggleProductFlag(id: string, flag: "active" | "featured", value: boolean): Promise<ActionResult> {
  return adminMutation({ action: `${flag}:${value}`, entity: "product" }, async () => {
    await db.product.update({ where: { id }, data: { [flag]: value } });
    return { id };
  });
}

export async function reorderProducts(ids: string[]): Promise<ActionResult> {
  return adminMutation({ action: "reorder", entity: "product" }, async () => {
    await db.$transaction(ids.slice(0, 500).map((id, i) => db.product.update({ where: { id }, data: { sortOrder: i } })));
    return { message: "Order saved." };
  });
}

/** Bulk price editor: fields named price_<variantId>, labelAr_<id>, labelEn_<id>, sku_<id>. */
export async function savePricesAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return adminMutation({ action: "bulk-prices", entity: "productVariant" }, async () => {
    const ids = new Set<string>();
    for (const key of fd.keys()) {
      const m = key.match(/^(price|labelAr|labelEn|sku)_(.+)$/);
      if (m) ids.add(m[2]);
    }
    const existing = await db.productVariant.findMany({ where: { id: { in: [...ids] } } });
    let changed = 0;
    await db.$transaction(
      existing.flatMap((v) => {
        const next = {
          price: price(fd.get(`price_${v.id}`)),
          labelAr: str(fd, `labelAr_${v.id}`, 100),
          labelEn: str(fd, `labelEn_${v.id}`, 100),
          sku: str(fd, `sku_${v.id}`, 60),
        };
        const same = (v.price === null ? null : Number(v.price)) === next.price && v.labelAr === next.labelAr && v.labelEn === next.labelEn && v.sku === next.sku;
        if (same) return [];
        changed++;
        return [db.productVariant.update({ where: { id: v.id }, data: next })];
      }),
    );
    return { summary: `${changed} variants`, message: "Prices saved." };
  });
}
