/**
 * Idempotent seed: safe to run on every deploy.
 * - Catalogue, recipes, pages, FAQ, home content: only inserted when the table is empty.
 * - Owner admin: created from ADMIN_EMAIL / ADMIN_PASSWORD when no admin exists.
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import * as d from "./seed-data";
import { productPhotos } from "./product-photos";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const HOME_SECTIONS = ["hero", "lines", "marquee", "bestSellers", "kit", "why", "video", "recipes", "wholesale", "reviews", "social", "newsletter"];

async function seedCatalogue() {
  if ((await db.category.count()) > 0) return console.log("· catalogue exists, skipped");
  for (const [i, c] of d.categories.entries()) await db.category.create({ data: { ...c, sortOrder: i } });
  for (const [i, t] of d.tasteGroups.entries()) await db.tasteGroup.create({ data: { ...t, sortOrder: i } });
  const cats = Object.fromEntries((await db.category.findMany()).map((c) => [c.slug, c.id]));
  const lines: [string, typeof d.syrups][] = [["syrups", d.syrups], ["pure-sauces", d.pureSauces], ["toppings", d.toppings], ["frappe-mix", d.frappeMix]];
  for (const [line, items] of lines) {
    const copy = d.lineCopy[line];
    for (const [i, p] of items.entries()) {
      const variants = line === "frappe-mix"
        ? [{ labelAr: "علبة", labelEn: "Can", sortOrder: 0 }, { labelAr: "كيس", labelEn: "Pouch", sortOrder: 1 }]
        : [{ labelAr: "", labelEn: "", sortOrder: 0 }];
      await db.product.create({
        data: {
          slug: p.slug, categoryId: cats[line], nameAr: p.ar, nameEn: p.en, brandColor: p.color,
          descriptionAr: copy.ar(p), descriptionEn: copy.en(p),
          bestUsedInAr: p.uses.map((u) => d.USES[u][0]).join("، "),
          bestUsedInEn: p.uses.map((u) => d.USES[u][1]).join(", "),
          featured: Boolean(p.featured), sortOrder: i,
          seoTitleAr: copy.seoAr(p), seoTitleEn: copy.seoEn(p),
          tasteGroups: { connect: p.tastes.map((slug) => ({ slug })) },
          variants: { create: variants },
        },
      });
    }
  }
  // "Pairs well with": same flavor in the other lines.
  const all = await db.product.findMany({ select: { id: true, slug: true } });
  const bySlug = new Map<string, string[]>();
  for (const p of all) bySlug.set(p.slug, [...(bySlug.get(p.slug) ?? []), p.id]);
  for (const ids of bySlug.values()) {
    if (ids.length < 2) continue;
    for (const id of ids) await db.product.update({ where: { id }, data: { pairsWith: { connect: ids.filter((x) => x !== id).map((x) => ({ id: x })) } } });
  }
  console.log(`✓ catalogue: ${all.length} products`);
}

/** Attach the bundled cut-out photos to products that still have no images (admin uploads are never touched). */
async function seedProductPhotos() {
  let added = 0, refreshed = 0;
  for (const ph of productPhotos) {
    const p = await db.product.findFirst({ where: { slug: ph.slug, category: { slug: ph.line } }, include: { images: { select: { id: true, url: true, width: true, height: true, blur: true } } } });
    if (!p) continue;
    // Bundled photos live under /products/<line>/<slug>[-v2|-can].png; when a file is replaced, the old link is moved to it.
    const earlier = new RegExp(`^/products/${ph.line}/${ph.slug}(-v\\d+|-can)?\\.png$`);
    const own = p.images.find((i) => i.url === ph.url) ?? p.images.find((i) => earlier.test(i.url));
    if (own) {
      if (own.url !== ph.url || own.width !== ph.width || own.height !== ph.height || own.blur !== ph.blur) {
        await db.productImage.update({ where: { id: own.id }, data: { url: ph.url, width: ph.width, height: ph.height, blur: ph.blur } });
        refreshed++;
      }
      continue;
    }
    if (p.images.length > 0) continue; // the admin uploaded its own photos
    await db.productImage.create({
      data: { productId: p.id, url: ph.url, altAr: p.nameAr, altEn: p.nameEn, kind: "CUTOUT", isMain: true, width: ph.width, height: ph.height, blur: ph.blur, sortOrder: 0 },
    });
    added++;
  }
  console.log(`✓ product photos: ${added} attached, ${refreshed} refreshed`);
}

async function seedRecipes() {
  if ((await db.recipe.count()) > 0) return console.log("· recipes exist, skipped");
  for (const r of d.recipes) {
    const ingredients = [];
    for (const [i, ing] of r.ingredients.entries()) {
      const product = ing.product ? await db.product.findFirst({ where: { slug: ing.product, category: { slug: ing.line } } }) : null;
      ingredients.push({ textAr: ing.ar, textEn: ing.en, sortOrder: i, productId: product?.id ?? null });
    }
    const { ingredients: _skip, ...data } = r;
    void _skip;
    await db.recipe.create({ data: { ...data, ingredients: { create: ingredients } } });
  }
  console.log(`✓ recipes: ${d.recipes.length}`);
}

async function seedContent() {
  for (const [i, key] of HOME_SECTIONS.entries()) {
    await db.homeSection.upsert({ where: { key }, update: {}, create: { key, sortOrder: i, enabled: true } });
  }
  if ((await db.valueCard.count()) === 0) for (const [i, v] of d.valueCards.entries()) await db.valueCard.create({ data: { ...v, sortOrder: i } });
  if ((await db.heroSlide.count()) === 0) for (const [i, s] of d.heroSlides.entries()) await db.heroSlide.create({ data: { ...s, sortOrder: i } });
  // Earlier seeds used blue and brown slide colors; move only those untouched values to the brand palette.
  for (const [from, to] of [["#1565C0", "#8E2E17"], ["#4E2A1E", "#3B2418"]]) await db.heroSlide.updateMany({ where: { bgColor: from }, data: { bgColor: to } });
  if ((await db.faqItem.count()) === 0) for (const [i, f] of d.faq.entries()) await db.faqItem.create({ data: { ...f, sortOrder: i } });
  for (const p of d.pages) await db.page.upsert({ where: { slug: p.slug }, update: {}, create: { isDraft: true, ...p } });
  console.log("✓ home sections, value cards, hero slides, FAQ, pages");
}

async function seedOwner() {
  if ((await db.adminUser.count()) > 0) return console.log("· admin exists, skipped");
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return console.log("! ADMIN_EMAIL / ADMIN_PASSWORD not set — owner not created");
  await db.adminUser.create({ data: { email, name: "Owner", role: "OWNER", mustChangePassword: true, passwordHash: await bcrypt.hash(password, 12) } });
  console.log(`✓ owner admin: ${email} (must change password on first login)`);
}

/** Fills contact fields that were saved empty in the admin; anything typed there is kept. */
async function fillContactBlanks() {
  const row = await db.siteSetting.findUnique({ where: { key: "contact" } });
  if (!row || typeof row.value !== "object" || row.value === null) return;
  const v = row.value as Record<string, unknown>;
  const addr = (v.address ?? {}) as { ar?: string; en?: string };
  const next = { ...v };
  if (!v.phone) next.phone = "01101075493";
  if (!v.whatsapp) next.whatsapp = "201101075493";
  if (!addr.ar && !addr.en) next.address = { ar: "العبور، جمعية المهندسين العرب، طريق ٦ تقاطع طريق ١١", en: "Al-Obour, Arab Engineers Association, Road 6, intersection with Road 11" };
  if (JSON.stringify(next) !== JSON.stringify(v)) {
    await db.siteSetting.update({ where: { key: "contact" }, data: { value: next as object } });
    console.log("✓ contact blanks filled");
  }
}

async function main() {
  await seedCatalogue();
  await seedProductPhotos();
  await fillContactBlanks();
  await seedRecipes();
  await seedContent();
  await seedOwner();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
