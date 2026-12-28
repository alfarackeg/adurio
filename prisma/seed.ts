/**
 * Idempotent seed: safe to run on every deploy.
 * - Catalogue, recipes, pages, FAQ, home content: only inserted when the table is empty.
 * - Owner admin: created from ADMIN_EMAIL / ADMIN_PASSWORD when no admin exists.
 */
import "dotenv/config";
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import * as d from "./seed-data";
import * as list from "./price-list";
import { MORE_RECIPES } from "./recipe-list";
import { syrupDose } from "./syrup-dose";
import { productPhotos } from "./product-photos";
import { newPhotos } from "../src/lib/new-photos";
import { defaultSettings } from "../src/config/site";
import { parseBlogFile } from "../src/lib/blog-file";

/** Previews share the live database, so what changes it for good runs on production deployments only (or locally with COPY_FIXES=1). */
const live = process.env.VERCEL_ENV === "production" || process.env.COPY_FIXES === "1";

// The build machine can be far from the database: the default limit of 5 seconds is too short for loading the price list in one transaction.
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }), transactionOptions: { maxWait: 30_000, timeout: 180_000 } });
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
  // The new studio photos go into the database on production only: previews share it, and show them through src/lib/catalog.ts.
  const studio = live ? newPhotos : {};
  const photos = [
    ...productPhotos.filter((p) => !studio[`${p.line}/${p.slug}`]),
    ...Object.entries(studio).map(([key, photo]) => ({ line: key.split("/")[0], slug: key.split("/")[1], ...photo })),
  ];
  // Each photo is attached once: one that is removed in the admin to hide a product must not come back with the next deployment.
  const key = "photosAttached";
  const attached = new Set(((await db.siteSetting.findUnique({ where: { key } }))?.value as { list?: string[] } | null)?.list ?? []);
  for (const ph of photos) {
    const p = await db.product.findFirst({ where: { slug: ph.slug, category: { slug: ph.line } }, include: { images: { select: { id: true, url: true, width: true, height: true, blur: true } } } });
    if (!p) continue;
    // Bundled photos live under /products/<line>/<slug>[-v2|-can|-black…].png or .webp; when a file is replaced, the old link is moved to it.
    const earlier = new RegExp(`^/products/${ph.line}/${ph.slug}(-(v\\d+|can|black|puree|sleeve|studio)(-v?\\d+)*)?\\.(png|webp)$`);
    const own = p.images.find((i) => i.url === ph.url) ?? p.images.find((i) => earlier.test(i.url));
    if (own) {
      if (own.url !== ph.url || own.width !== ph.width || own.height !== ph.height || own.blur !== ph.blur) {
        await db.productImage.update({ where: { id: own.id }, data: { url: ph.url, width: ph.width, height: ph.height, blur: ph.blur } });
        refreshed++;
      }
      continue;
    }
    if (p.images.length > 0 || attached.has(`${ph.line}/${ph.slug}`)) continue; // the admin uploaded its own photos, or removed this one
    await db.productImage.create({
      data: { productId: p.id, url: ph.url, altAr: p.nameAr, altEn: p.nameEn, kind: "CUTOUT", isMain: true, width: ph.width, height: ph.height, blur: ph.blur, sortOrder: 0 },
    });
    added++;
  }
  if (live) {
    const value = { list: [...new Set([...attached, ...photos.map((p) => `${p.line}/${p.slug}`)])] };
    await db.siteSetting.upsert({ where: { key }, create: { key, value }, update: { value } });
  }
  console.log(`✓ product photos: ${added} attached, ${refreshed} refreshed`);
}

type IngredientSeed = d.RecipeSeed["ingredients"];

/** Turns recipe ingredients into rows, linked to our products. All products are read at once: one query per ingredient takes minutes from a far build machine. */
async function ingredientLinker() {
  const products = await db.product.findMany({ select: { id: true, slug: true, category: { select: { slug: true } } } });
  const ids = new Map(products.map((p) => [`${p.category.slug}/${p.slug}`, p.id]));
  return (list: IngredientSeed) => list.map((ing, i) => ({ textAr: ing.ar, textEn: ing.en, sortOrder: i, productId: (ing.product && ids.get(`${ing.line}/${ing.product}`)) || null }));
}

async function addRecipes(recipes: d.RecipeSeed[], before?: Date) {
  const rows = await ingredientLinker();
  const withId = recipes.map((r) => ({ id: randomUUID(), ...r }));
  await db.$transaction([
    db.recipe.createMany({
      data: withId.map(({ ingredients: _skip, ...data }, n) => { void _skip; return { ...data, ...(before && { createdAt: new Date(before.getTime() - (n + 1) * 1000) }) }; }),
    }),
    db.recipeIngredient.createMany({ data: withId.flatMap((r) => rows(r.ingredients).map((i) => ({ ...i, recipeId: r.id }))) }),
  ]);
}

async function seedRecipes() {
  if ((await db.recipe.count()) > 0) return console.log("· recipes exist, skipped");
  await addRecipes(d.recipes);
  console.log(`✓ recipes: ${d.recipes.length}`);
}

/** The recipes in recipe-list.ts and the alcohol question, once, on production only (previews share its database). Runs after the price list, which adds some of their products. */
async function loadRecipes() {
  if (!live) return;
  const key = "recipes2026-12";
  if (await db.siteSetting.findUnique({ where: { key } })) return console.log("· new recipes already loaded");
  const have = new Set((await db.recipe.findMany({ select: { slug: true } })).map((r) => r.slug));
  const work = MORE_RECIPES.filter((r) => !have.has(r.slug));
  const rows = await ingredientLinker();
  // Recipes the site started with whose amounts have been replaced by published ones. One edited in the admin is left alone.
  for (const was of d.recipes) {
    const now = MORE_RECIPES.find((r) => r.slug === was.slug);
    const row = now && (await db.recipe.findUnique({ where: { slug: was.slug }, include: { ingredients: { orderBy: { sortOrder: "asc" } } } }));
    if (!row || row.stepsAr !== was.stepsAr || row.titleAr !== was.titleAr || row.ingredients.map((i) => i.textAr).join() !== was.ingredients.map((i) => i.ar).join()) continue;
    const { ingredients, ...data } = now;
    await db.recipe.update({ where: { id: row.id }, data: { ...data, ingredients: { deleteMany: {}, create: rows(ingredients) } } });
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
  if (!live) return;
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
  if (!live) return;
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

/** The founding year is 2019 (Feras, 2026-12-28): corrects texts saved in the database, once, on production. */
async function fixYear() {
  const key = "year2019";
  if (!live || (await db.siteSetting.findUnique({ where: { key } }))) return;
  const fix = (s: string) => s.replaceAll("1882", "2019").replaceAll("١٨٨٢", "٢٠١٩");
  const work = [];
  const changed = <T extends object>(row: T) => Object.fromEntries(Object.entries(row).filter(([, v]) => typeof v === "string" && fix(v) !== v).map(([k, v]) => [k, fix(v as string)]));
  // Ids and page addresses never hold the year, so only texts are touched.
  for (const r of await db.siteSetting.findMany()) {
    const now = JSON.stringify(r.value);
    if (fix(now) !== now) work.push(db.siteSetting.update({ where: { key: r.key }, data: { value: JSON.parse(fix(now)) } }));
  }
  for (const r of await db.page.findMany()) if (Object.keys(changed(r)).length) work.push(db.page.update({ where: { slug: r.slug }, data: changed(r) }));
  for (const r of await db.heroSlide.findMany()) if (Object.keys(changed(r)).length) work.push(db.heroSlide.update({ where: { id: r.id }, data: changed(r) }));
  for (const r of await db.valueCard.findMany()) if (Object.keys(changed(r)).length) work.push(db.valueCard.update({ where: { id: r.id }, data: changed(r) }));
  for (const r of await db.faqItem.findMany()) if (Object.keys(changed(r)).length) work.push(db.faqItem.update({ where: { id: r.id }, data: changed(r) }));
  for (const r of await db.category.findMany()) if (Object.keys(changed(r)).length) work.push(db.category.update({ where: { id: r.id }, data: changed(r) }));
  for (const r of await db.product.findMany()) if (Object.keys(changed(r)).length) work.push(db.product.update({ where: { id: r.id }, data: changed(r) }));
  await db.$transaction([...work, db.siteSetting.create({ data: { key, value: { loaded: true } } })]);
  console.log(`✓ founding year corrected in ${work.length} rows`);
}

/** Fills the Facebook and Instagram links if the social settings were saved without them; once, so a link cleared later in the admin stays cleared. */
async function fillSocial() {
  const key = "social2026-12";
  if (!live || (await db.siteSetting.findUnique({ where: { key } }))) return;
  const row = await db.siteSetting.findUnique({ where: { key: "social" } });
  const { social } = defaultSettings();
  // With nothing saved, the site and the admin already show the defaults.
  if (row) {
    const saved = row.value as Record<string, string>;
    await db.siteSetting.update({ where: { key: "social" }, data: { value: { ...saved, facebook: saved.facebook || social.facebook, instagram: saved.instagram || social.instagram } } });
  }
  await db.siteSetting.create({ data: { key, value: { loaded: true } } });
  console.log("✓ social links");
}

/**
 * The first blog articles, from prisma/blog/<slug>.<ar|en>.md. Raise BLOG_VERSION after changing those files: the new text then replaces only articles
 * nobody has saved in the admin since. An article deleted in the admin does not come back. Runs on previews too, which share the live database.
 */
const BLOG_VERSION = 2;
async function seedBlog() {
  const key = "blogArticles";
  const had = ((await db.siteSetting.findUnique({ where: { key } }))?.value as { version?: number } | null)?.version ?? 0;
  if (had >= BLOG_VERSION) return;
  const dir = join(process.cwd(), "prisma/blog");
  const files = readdirSync(dir).filter((f) => f.endsWith(".md")).sort().map((f) => parseBlogFile(readFileSync(join(dir, f), "utf8"), f));
  for (const ar of files.filter((f) => f.locale === "ar")) {
    const en = files.find((f) => f.locale === "en" && f.slug === ar.slug);
    const data = {
      titleAr: ar.title, excerptAr: ar.excerpt, bodyAr: ar.body, titleEn: en?.title ?? "", excerptEn: en?.excerpt ?? "", bodyEn: en?.body ?? "",
      products: ar.products, recipes: ar.recipes, published: true,
    };
    const row = await db.blogPost.findUnique({ where: { slug: ar.slug } });
    const now = new Date();
    // Rows written here carry the same two dates; saving in the admin moves updatedAt.
    if (!row && !had) await db.blogPost.create({ data: { slug: ar.slug, ...data, createdAt: now, updatedAt: now } });
    else if (row && Math.abs(row.updatedAt.getTime() - row.createdAt.getTime()) < 2000) await db.blogPost.update({ where: { id: row.id }, data: { ...data, createdAt: now, updatedAt: now } });
  }
  const value = { version: BLOG_VERSION };
  await db.siteSetting.upsert({ where: { key }, create: { key, value }, update: { value } });
  console.log(`✓ blog articles, version ${BLOG_VERSION}`);
}

/** There is no "Borio": the product is called Cookies (Feras, 2026-12-29). Renames it once, texts and page addresses, and gives its two milkshakes our cookies syrup. */
async function fixCookies() {
  const key = "cookies2026-12";
  if (!live || (await db.siteSetting.findUnique({ where: { key } }))) return;
  const fix = (s: string) => s.replaceAll("بوريو", "كوكيز").replaceAll("pistachio, Borio", "pistachio, cookies").replaceAll("Borio", "Cookies").replaceAll("borio", "cookies");
  const changed = <T extends object>(row: T) => Object.fromEntries(Object.entries(row).filter(([, v]) => typeof v === "string" && fix(v) !== v).map(([k, v]) => [k, fix(v as string)]));
  const work = [];
  for (const r of await db.category.findMany()) if (Object.keys(changed(r)).length) work.push(db.category.update({ where: { id: r.id }, data: changed(r) }));
  for (const r of await db.product.findMany()) if (Object.keys(changed(r)).length) work.push(db.product.update({ where: { id: r.id }, data: changed(r) }));
  for (const r of await db.page.findMany()) if (Object.keys(changed(r)).length) work.push(db.page.update({ where: { slug: r.slug }, data: changed(r) }));
  for (const r of await db.faqItem.findMany()) if (Object.keys(changed(r)).length) work.push(db.faqItem.update({ where: { id: r.id }, data: changed(r) }));
  const rows = await ingredientLinker();
  for (const r of await db.recipe.findMany({ where: { slug: { contains: "borio" } } })) {
    const now = MORE_RECIPES.find((x) => x.slug === fix(r.slug));
    if (!now) continue;
    const { ingredients, ...data } = now;
    work.push(db.recipe.update({ where: { id: r.id }, data: { ...data, ingredients: { deleteMany: {}, create: rows(ingredients) } } }));
  }
  await db.$transaction([...work, db.siteSetting.create({ data: { key, value: { loaded: true } } })]);
  console.log(`✓ Borio renamed to Cookies in ${work.length} rows`);
}

/** Brings the syrup in every saved recipe down to Feras's amounts (syrup-dose.ts), once; from then on the amounts are edited in the admin. */
async function fixSyrupDoses() {
  const key = "syrupDose2026-12";
  if (!live || (await db.siteSetting.findUnique({ where: { key } }))) return;
  const work = [];
  for (const r of await db.recipe.findMany({ include: { ingredients: { include: { product: { select: { category: { select: { slug: true } } } } } } } })) {
    const syrups = r.ingredients.filter((i) => i.product?.category.slug === "syrups");
    for (const i of syrups) {
      const textAr = syrupDose(i.textAr, syrups.length, r.servings ?? 1), textEn = syrupDose(i.textEn, syrups.length, r.servings ?? 1);
      if (textAr !== i.textAr || textEn !== i.textEn) work.push(db.recipeIngredient.update({ where: { id: i.id }, data: { textAr, textEn } }));
    }
  }
  await db.$transaction([...work, db.siteSetting.create({ data: { key, value: { loaded: true } } })]);
  console.log(`✓ syrup amounts lowered in ${work.length} ingredient lines`);
}

async function main() {
  await seedCatalogue();
  await fillContactBlanks();
  await seedRecipes();
  await seedContent();
  await fixCopy();
  await loadPriceList();
  await seedProductPhotos();
  await loadRecipes();
  await fixYear();
  await fillSocial();
  await fixCookies();
  await fixSyrupDoses();
  await seedBlog();
  await seedOwner();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
