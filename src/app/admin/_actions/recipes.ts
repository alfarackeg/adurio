"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { adminMutation } from "@/admin/server";
import type { ActionResult } from "@/admin/types";
import { bool, int, loc, slugify, str } from "@/admin/form";

const ingSchema = z.object({ textAr: z.string().max(300), textEn: z.string().max(300), productId: z.string().nullable().optional() });

export async function saveRecipeAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return adminMutation({ action: "save", entity: "recipe" }, async () => {
    const id = str(fd, "id");
    const titleAr = str(fd, "titleAr", 200), titleEn = str(fd, "titleEn", 200);
    const slug = slugify(str(fd, "slug") || titleEn);
    if (!titleAr || !titleEn || !slug) return { ok: false, message: "Please check the highlighted fields." };
    let ingredients: z.infer<typeof ingSchema>[] = [];
    try {
      ingredients = (JSON.parse(str(fd, "ingredients", 50000) || "[]") as unknown[]).map((x) => ingSchema.parse(x)).filter((i) => i.textAr || i.textEn).slice(0, 40);
    } catch {
      return { ok: false, message: "Please check the highlighted fields." };
    }
    const kind = str(fd, "kind") === "DESSERT" ? "DESSERT" : "DRINK";
    const data = {
      slug, titleAr, titleEn, kind: kind as "DRINK" | "DESSERT", ...loc(fd, "summary", 600), ...loc(fd, "steps", 6000), ...loc(fd, "notes", 6000),
      image: str(fd, "image", 2000) || null, prepMinutes: int(fd, "prepMinutes"), servings: int(fd, "servings"), published: bool(fd, "published"),
    };
    const recipeId = await db.$transaction(async (tx) => {
      const r = id ? await tx.recipe.update({ where: { id }, data }) : await tx.recipe.create({ data });
      await tx.recipeIngredient.deleteMany({ where: { recipeId: r.id } });
      if (ingredients.length)
        await tx.recipeIngredient.createMany({
          data: ingredients.map((i, n) => ({ recipeId: r.id, textAr: i.textAr || i.textEn, textEn: i.textEn || i.textAr, productId: i.productId || null, sortOrder: n })),
        });
      return r.id;
    });
    return { id: recipeId, summary: titleAr };
  });
}

export async function deleteRecipeAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return adminMutation({ action: "delete", entity: "recipe" }, async () => {
    const id = str(fd, "id");
    await db.recipe.delete({ where: { id } });
    return { id, message: "Deleted." };
  });
}
