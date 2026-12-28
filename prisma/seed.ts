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
import * as list from "./price-list";
import { MORE_RECIPES } from "./recipe-list";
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

async function ingredientRows(list: d.RecipeSeed["ingredients"]) {
  const rows = [];
  for (const [i, ing] of list.entries()) {
    const product = ing.product ? await db.product.findFirst({ where: { slug: ing.product, category: { slug: ing.line } } }) : null;
    rows.push({ textAr: ing.ar, textEn: ing.en, sortOrder: i, productId: product?.id ?? null });
  }
  return rows;
}

async function addRecipes(recipes: d.RecipeSeed[], before?: Date) {
  for (const [n, r] of recipes.entries()) {
    const ingredients = await ingredientRows(r.ingredients);
    const { ingredients: _skip, ...data } = r;
    void _skip;
    await db.recipe.create({ data: { ...data, ...(before && { createdAt: new Date(before.getTime() - (n + 1) * 1000) }), ingredients: { create: ingredients } } });
  }
}

async function seedRecipes() {
  if ((await db.recipe.count()) > 0) return console.log("· recipes exist, skipped");
  await addRecipes(d.recipes);
  console.log(`✓ recipes: ${d.recipes.length}`);
}

/** The recipes in recipe-list.ts and the alcohol question, once, on production only (previews share its database). Runs after the price list, which adds some of their products. */
async function loadRecipes() {
  if (process.env.VERCEL_ENV !== "production" && process.env.COPY_FIXES !== "1") return;
  const key = "recipes2026-12";
  if (await db.siteSetting.findUnique({ where: { key } })) return console.log("· new recipes already loaded");
  const have = new Set((await db.recipe.findMany({ select: { slug: true } })).map((r) => r.slug));
  const work = MORE_RECIPES.filter((r) => !have.has(r.slug));
  // Recipes the site started with whose amounts have been replaced by published ones. One edited in the admin is left alone.
  for (const was of d.recipes) {
    const now = MORE_RECIPES.find((r) => r.slug === was.slug);
    const row = now && (await db.recipe.findUnique({ where: { slug: was.slug }, include: { ingredients: { orderBy: { sortOrder: "asc" } } } }));
    if (!row || row.stepsAr !== was.stepsAr || row.titleAr !== was.titleAr || row.ingredients.map((i) => i.textAr).join() !== was.ingredients.map((i) => i.ar).join()) continue;
    const { ingredients, ...data } = now;
    await db.recipe.update({ where: { id: row.id }, data: { ...data, ingredients: { deleteMany: {}, create: await ingredientRows(ingredients) } } });
    console.log(`✓ recipe amounts replaced: ${was.slug}`);
  }
  // The site lists the newest first: dated just before the existing ones, they follow them in the order written.
  const oldest = await db.recipe.findFirst({ orderBy: { createdAt: "asc" }, select: { createdAt: true } });
  await addRecipes(work, oldest?.createdAt ?? new Date());
  const q = d.faq[d.faq.length - 1];
  if (!(await db.faqItem.findFirst({ where: { questionAr: q.questionAr } }))) await db.faqItem.create({ data: { ...q, sortOrder: await db.faqItem.count() } });
  await db.siteSetting.create({ data: { key, value: { loaded: true } } });
  console.log(`✓ new recipes: ${work.length}`);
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
  if (!addr.ar && !addr.en) next.address = { ar: "العبور، جمعية المهندسين العرب، طريق 6 تقاطع طريق 11", en: "Al-Obour, Arab Engineers Association, Road 6, intersection with Road 11" };
  if (JSON.stringify(next) !== JSON.stringify(v)) {
    await db.siteSetting.update({ where: { key: "contact" }, data: { value: next as object } });
    console.log("✓ contact blanks filled");
  }
}

/**
 * Wording corrections for rows seeded by earlier versions. A row changes only while it still holds the old text exactly.
 * Previews share the live database, so this runs on production deployments only (or locally with COPY_FIXES=1).
 */
async function fixCopy() {
  if (process.env.VERCEL_ENV !== "production" && process.env.COPY_FIXES !== "1") return;
  const swap = (from: string, to: string, run: (from: string, to: string) => Promise<{ count: number }>) => run(from, to);
  const line = { slug: "blueberry", category: { slug: "toppings" } };
  const counts = await Promise.all([
    swap("قطع وطعم الفاكهة في كل كوباية", "طعم الفاكهة في كل كوباية", (a, b) => db.category.updateMany({ where: { blurbAr: a }, data: { blurbAr: b } })),
    swap("توت", "توت أزرق", (a, b) => db.product.updateMany({ where: { ...line, nameAr: a }, data: { nameAr: b } })),
    swap("صوص توبينج توت من أدوريو في زجاجة ضغط سهلة، لتزيين الآيس كريم والوافل والكيك والمشروبات.", "صوص توبينج توت أزرق من أدوريو في زجاجة ضغط سهلة، لتزيين الآيس كريم والوافل والكيك والمشروبات.", (a, b) => db.product.updateMany({ where: { ...line, descriptionAr: a }, data: { descriptionAr: b } })),
    swap("صوص توبينج توت | توبينج للآيس كريم والوافل", "صوص توبينج توت أزرق | توبينج للآيس كريم والوافل", (a, b) => db.product.updateMany({ where: { ...line, seoTitleAr: a }, data: { seoTitleAr: b } })),
    swap("2 بولة آيس كريم فانيليا", "بولتين آيس كريم فانيليا", (a, b) => db.recipeIngredient.updateMany({ where: { textAr: a }, data: { textAr: b } })),
    swap("1 شوت إسبريسو (اختياري)", "شوت إسبريسو (اختياري)", (a, b) => db.recipeIngredient.updateMany({ where: { textAr: a }, data: { textAr: b } })),
  ]);
  for (const r of d.recipes.filter((x) => x.slug === "caramel-frappe")) {
    await db.recipe.updateMany({ where: { slug: r.slug, stepsAr: { endsWith: "وزيّن بكريمة ورشة كراميل." } }, data: { stepsAr: r.stepsAr } });
    await db.recipe.updateMany({ where: { slug: r.slug, stepsEn: { endsWith: "top with cream and more caramel." } }, data: { stepsEn: r.stepsEn } });
  }
  console.log(`✓ wording corrected in ${counts.reduce((n, r) => n + r.count, 0)} places`);
}

/**
 * Loads the owner's price list (price-list.ts) once: sizes and prices for products without a price, and the products the catalogue lacked.
 * Production only, like fixCopy. A marker row makes sure later changes in the admin are never overwritten.
 */
async function loadPriceList() {
  if (process.env.VERCEL_ENV !== "production" && process.env.COPY_FIXES !== "1") return;
  const key = "priceList2026-12";
  if (await db.siteSetting.findUnique({ where: { key } })) return console.log("· price list already loaded");
  const work = [];
  for (const [line, prices] of Object.entries(list.PRICES)) {
    const category = await db.category.findUnique({ where: { slug: line }, include: { products: { include: { variants: { orderBy: { sortOrder: "asc" } } } } } });
    if (!category) continue;
    const size = { labelAr: list.SIZES[line].ar, labelEn: list.SIZES[line].en };
    for (const p of category.products) {
      if (prices[p.slug] === undefined || !p.variants.length || p.variants.some((v) => v.price !== null)) continue;
      work.push(db.productVariant.update({ where: { id: p.variants[0].id }, data: { ...size, price: prices[p.slug] } }));
    }
    const copy = d.lineCopy[line];
    const have = new Set(category.products.map((p) => p.slug));
    for (const [i, p] of (list.NEW_PRODUCTS[line] ?? []).entries()) {
      if (have.has(p.slug)) continue;
      work.push(db.product.create({
        data: {
          slug: p.slug, categoryId: category.id, nameAr: p.ar, nameEn: p.en, brandColor: p.color,
          descriptionAr: copy.ar(p), descriptionEn: copy.en(p),
          bestUsedInAr: p.uses.map((u) => d.USES[u][0]).join("، "), bestUsedInEn: p.uses.map((u) => d.USES[u][1]).join(", "),
          seoTitleAr: copy.seoAr(p), seoTitleEn: copy.seoEn(p), sortOrder: category.products.length + i,
          tasteGroups: { connect: p.tastes.map((slug) => ({ slug })) },
          variants: { create: [{ ...size, price: prices[p.slug], sortOrder: 0 }] },
        },
      }));
    }
  }
  // The home page's best sellers replace the stars set by the first seed.
  const stars = [
    db.product.updateMany({ data: { featured: false } }),
    ...list.BEST_SELLERS.map((k) => k.split("/")).map(([line, slug]) => db.product.updateMany({ where: { slug, category: { slug: line } }, data: { featured: true } })),
  ];
  await db.$transaction([...work, ...stars, db.siteSetting.create({ data: { key, value: { loaded: true } } })]);
  // Same flavour in the other lines, both ways.
  for (const slug of new Set(Object.values(list.NEW_PRODUCTS).flat().map((p) => p.slug))) {
    const same = await db.product.findMany({ where: { slug }, select: { id: true } });
    for (const { id } of same) await db.product.update({ where: { id }, data: { pairsWith: { connect: same.filter((x) => x.id !== id) } } });
  }
  console.log(`✓ price list: ${work.length} products`);
}

async function main() {
  await seedCatalogue();
  await seedProductPhotos();
  await fillContactBlanks();
  await seedRecipes();
  await seedContent();
  await fixCopy();
  await loadPriceList();
  await loadRecipes();
  await seedOwner();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
