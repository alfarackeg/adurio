"use server";

import { z } from "zod";
import { getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { clientIp } from "@/lib/auth";
import { getSiteSettings } from "@/lib/settings";
import { loc, siteUrl } from "@/config/site";
import { L } from "@/lib/format";
import { whatsappLink } from "@/lib/whatsapp";
import { getProducts } from "@/lib/catalog";
import { governorates } from "@/data/governorates";

export type PublicResult = { ok: true; ref?: string; waUrl?: string } | { ok: false; error: "invalid" | "phone" | "tooMany" | "server" | "contactInfo"; fields?: string[] };

const HOUR = 60 * 60 * 1000;

/** Simple per-IP limit for public forms (stored in the LoginAttempt table under a "form:" key). */
async function limited(kind: string, max: number) {
  const key = `form:${kind}:${await clientIp()}`;
  const n = await db.loginAttempt.count({ where: { key, createdAt: { gte: new Date(Date.now() - HOUR) } } });
  if (n >= max) return true;
  await db.loginAttempt.create({ data: { key, success: true } });
  return false;
}

const digits = (s: string) => s.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0));
/** Normalises an Egyptian mobile to 01XXXXXXXXX, or returns "" if invalid. */
export async function normalizeEgyptMobile(raw: string) {
  let d = digits(raw).replace(/\D/g, "");
  if (d.startsWith("0020")) d = d.slice(4);
  else if (d.startsWith("20")) d = d.slice(2);
  if (!d.startsWith("0")) d = `0${d}`;
  return /^01[0125]\d{8}$/.test(d) ? d : "";
}

function makeRef(prefix: string) {
  const d = new Date();
  const ymd = `${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
  const alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  let r = "";
  for (let i = 0; i < 4; i++) r += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `${prefix}-${ymd}-${r}`;
}

const text = (max: number) => z.string().trim().max(max);
const utmSchema = z.record(z.string(), z.string().max(200)).nullable().optional();

// ---------------- Order ----------------

const orderSchema = z.object({
  locale: z.enum(["ar", "en"]),
  name: text(100).min(2),
  phone: text(30).min(8),
  governorate: z.string().refine((g) => governorates.some((x) => x.value === g)),
  city: text(100).default(""),
  address: text(500).default(""),
  customerType: z.enum(["HOME", "CAFE"]).default("HOME"),
  notes: text(1000).default(""),
  items: z.array(z.object({ productId: z.string().max(40), variantId: z.string().max(40).optional(), qty: z.number().int().min(1).max(999) })).min(1).max(100),
  utm: utmSchema,
  referrer: text(500).default(""),
  website: z.string().max(0).optional(), // honeypot
});

export async function submitOrder(input: z.input<typeof orderSchema>): Promise<PublicResult> {
  const parsed = orderSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid", fields: [...new Set(parsed.error.issues.map((i) => String(i.path[0])))] };
  const o = parsed.data;
  const phone = await normalizeEgyptMobile(o.phone);
  if (!phone) return { ok: false, error: "phone", fields: ["phone"] };
  try {
    if (await limited("order", 15)) return { ok: false, error: "tooMany" };
    // The same catalogue the visitor sees, so the order carries the price and size shown on the page.
    const products = await getProducts();
    const lines = o.items.flatMap((i) => {
      const p = products.find((x) => x.id === i.productId);
      if (!p) return [];
      const v = p.variants.find((x) => x.id === i.variantId) ?? (p.variants.length === 1 ? p.variants[0] : undefined);
      const size = v ? L(v.label, o.locale) : "";
      return [{ p, v, qty: i.qty, name: `${L(p.name, o.locale)} - ${L(p.lineName, o.locale)}`, size, unitPrice: v?.price ?? null }];
    });
    if (!lines.length) return { ok: false, error: "invalid", fields: ["items"] };
    const allPriced = lines.every((l) => l.unitPrice != null);
    const priced = lines.reduce((s, l) => s + (l.unitPrice ?? 0) * l.qty, 0);
    const total = allPriced ? priced : null;

    let ref = makeRef("AD");
    for (let i = 0; i < 3 && (await db.order.findUnique({ where: { ref } })); i++) ref = makeRef("AD");
    await db.order.create({
      data: {
        ref, name: o.name, phone, governorate: o.governorate, city: o.city, address: o.address, customerType: o.customerType,
        notes: o.notes, locale: o.locale, total, utm: o.utm ?? undefined, referrer: o.referrer,
        items: { create: lines.map((l) => ({ productId: l.p.id, variantId: l.v?.id ?? null, name: l.name, size: l.size, qty: l.qty, unitPrice: l.unitPrice })) },
      },
    });

    const [settings, t] = await Promise.all([getSiteSettings(), getTranslations({ locale: o.locale, namespace: "order" })]);
    const cur = loc(settings.orders.currency, o.locale);
    const gov = governorates.find((g) => g.value === o.governorate)!;
    const msg = [
      loc(settings.whatsapp.orderIntro, o.locale),
      `*${t("waHeader", { ref })}*`,
      "",
      ...lines.map((l) => `• ${l.name}${l.size ? ` (${l.size})` : ""} × ${l.qty}${l.unitPrice != null ? ` — ${l.unitPrice * l.qty} ${cur}` : ""}`),
      ...(priced ? ["", `${t(allPriced ? "waTotal" : "pricedTotal")}: ${priced} ${cur} (${t("exVat")})`] : []),
      "",
      `${t("waName")}: ${o.name}`,
      `${t("waPhone")}: ${phone}`,
      `${t("waAddress")}: ${[o.locale === "ar" ? gov.ar : gov.en, o.city, o.address].filter(Boolean).join(o.locale === "ar" ? "، " : ", ")}`,
      `${t("waType")}: ${t(o.customerType === "CAFE" ? "typeCafe" : "typeHome")}`,
      ...(o.notes ? [`${t("waNotes")}: ${o.notes}`] : []),
    ].join("\n");
    return { ok: true, ref, waUrl: whatsappLink(settings.contact.whatsapp, msg) };
  } catch (e) {
    console.error("[order]", e);
    return { ok: false, error: "server" };
  }
}

// ---------------- Wholesale ----------------

const wholesaleSchema = z.object({
  locale: z.enum(["ar", "en"]),
  businessName: text(150).min(2),
  businessType: text(60).min(1),
  governorate: z.string().refine((g) => governorates.some((x) => x.value === g)),
  contactPerson: text(100).min(2),
  phone: text(30).min(8),
  productsOfInterest: text(1000).default(""),
  monthlyQuantity: text(200).default(""),
  notes: text(2000).default(""),
  utm: utmSchema,
  website: z.string().max(0).optional(),
});

export async function submitWholesale(input: z.input<typeof wholesaleSchema>): Promise<PublicResult> {
  const parsed = wholesaleSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid", fields: [...new Set(parsed.error.issues.map((i) => String(i.path[0])))] };
  const w = parsed.data;
  const phone = await normalizeEgyptMobile(w.phone);
  if (!phone) return { ok: false, error: "phone", fields: ["phone"] };
  try {
    if (await limited("wholesale", 10)) return { ok: false, error: "tooMany" };
    let ref = makeRef("WS");
    for (let i = 0; i < 3 && (await db.wholesaleRequest.findUnique({ where: { ref } })); i++) ref = makeRef("WS");
    const { website: _w, utm, ...rest } = w;
    await db.wholesaleRequest.create({ data: { ...rest, phone, ref, utm: utm ?? undefined } });
    const [settings, t] = await Promise.all([getSiteSettings(), getTranslations({ locale: w.locale, namespace: "wholesale" })]);
    const msg = [
      loc(settings.whatsapp.wholesaleIntro, w.locale), `#${ref}`, "",
      `${t("businessName")}: ${w.businessName} (${w.businessType})`,
      `${t("contactPerson")}: ${w.contactPerson} — ${phone}`,
      w.productsOfInterest && `${t("productsOfInterest")}: ${w.productsOfInterest}`,
      w.monthlyQuantity && `${t("monthlyQuantity")}: ${w.monthlyQuantity}`,
    ].filter(Boolean).join("\n");
    return { ok: true, ref, waUrl: whatsappLink(settings.contact.whatsapp, msg) };
  } catch (e) {
    console.error("[wholesale]", e);
    return { ok: false, error: "server" };
  }
}

// ---------------- Contact ----------------

const contactSchema = z.object({
  locale: z.enum(["ar", "en"]),
  name: text(100).min(2),
  phone: text(30).default(""),
  email: text(200).default(""),
  message: text(5000).min(5),
  website: z.string().max(0).optional(),
});

export async function submitContact(input: z.input<typeof contactSchema>): Promise<PublicResult> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid", fields: [...new Set(parsed.error.issues.map((i) => String(i.path[0])))] };
  const c = parsed.data;
  const phone = c.phone ? await normalizeEgyptMobile(c.phone) : "";
  if (c.phone && !phone) return { ok: false, error: "phone", fields: ["phone"] };
  if (c.email && !z.email().safeParse(c.email).success) return { ok: false, error: "invalid", fields: ["email"] };
  if (!phone && !c.email) return { ok: false, error: "contactInfo", fields: ["phone", "email"] };
  try {
    if (await limited("contact", 10)) return { ok: false, error: "tooMany" };
    await db.contactMessage.create({ data: { name: c.name, phone, email: c.email.toLowerCase(), message: c.message, locale: c.locale } });
    return { ok: true };
  } catch (e) {
    console.error("[contact]", e);
    return { ok: false, error: "server" };
  }
}

// ---------------- Newsletter ----------------

export async function subscribe(input: { contact: string; name?: string; locale: string; source?: string; website?: string }): Promise<PublicResult> {
  if (input.website) return { ok: true };
  const raw = String(input.contact ?? "").trim().slice(0, 200);
  const email = z.email().safeParse(raw).success ? raw.toLowerCase() : "";
  const phone = email ? "" : await normalizeEgyptMobile(raw);
  if (!email && !phone) return { ok: false, error: "invalid" };
  try {
    if (await limited("subscribe", 10)) return { ok: false, error: "tooMany" };
    const exists = await db.subscriber.findFirst({ where: email ? { email } : { phone } });
    if (!exists) {
      await db.subscriber.create({
        data: { email, phone, name: String(input.name ?? "").trim().slice(0, 100), locale: input.locale === "en" ? "en" : "ar", source: String(input.source ?? "footer").slice(0, 30) },
      });
    }
    return { ok: true };
  } catch (e) {
    console.error("[subscribe]", e);
    return { ok: false, error: "server" };
  }
}

export async function productUrl(locale: string, line: string, slug: string) {
  return `${siteUrl()}/${locale}/products/${line}/${slug}`;
}
