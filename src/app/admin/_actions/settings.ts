"use server";

import { db } from "@/lib/db";
import { adminMutation } from "@/admin/server";
import type { ActionResult } from "@/admin/types";
import { bool, locObj, str, url } from "@/admin/form";
import { colors as defaultColors } from "@/theme/tokens";
import type { SettingsGroup } from "@/config/site";
import type { Prisma } from "@/generated/prisma/client";

const asset = (fd: FormData, k: string) => {
  const v = str(fd, k, 2000);
  return /^(https?:\/\/|\/)/i.test(v) ? v : "";
};
const id = (fd: FormData, k: string) => str(fd, k, 100).replace(/[^\w\-.]/g, "");

/** Builds the stored value for one settings group from the form. Unknown groups are rejected. */
const parsers: Partial<Record<SettingsGroup, (fd: FormData) => unknown>> = {
  brand: (fd) => {
    const colors: Record<string, string> = {};
    for (const key of Object.keys(defaultColors)) {
      const v = str(fd, `color_${key}`);
      if (/^#[0-9a-fA-F]{6}$/.test(v) && v.toLowerCase() !== defaultColors[key as keyof typeof defaultColors].toLowerCase()) colors[key] = v;
    }
    const logo = (k: string, fallback: string) => asset(fd, k) || fallback;
    return {
      name: locObj(fd, "name", 100),
      tagline: locObj(fd, "tagline", 200),
      since: locObj(fd, "since", 100),
      logo: {
        light: { ar: logo("logoLightAr", "/brand/logo-ar.svg"), en: logo("logoLightEn", "/brand/logo-en.svg") },
        dark: { ar: logo("logoDarkAr", "/brand/logo-ar-dark.svg"), en: logo("logoDarkEn", "/brand/logo-en-dark.svg") },
        mark: logo("logoMark", "/brand/logo-mark.svg"),
        markDark: logo("logoMarkDark", "/brand/logo-mark-dark.svg"),
      },
      ogImage: asset(fd, "ogImage") || "/brand/og-default.png",
      colors,
    };
  },
  contact: (fd) => ({
    phone: str(fd, "phone", 40),
    whatsapp: str(fd, "whatsapp", 30).replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/\D/g, ""),
    email: str(fd, "email", 200),
    address: locObj(fd, "address", 500),
    hours: locObj(fd, "hours", 300),
    mapEmbedUrl: (() => {
      // Accept either the src URL or the whole <iframe> snippet from Google Maps.
      const raw = str(fd, "mapEmbedUrl", 3000);
      const m = raw.match(/src="([^"]+)"/);
      const u = (m ? m[1] : raw).trim();
      return /^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed/i.test(u) ? u : "";
    })(),
  }),
  social: (fd) => ({ facebook: url(fd, "facebook"), instagram: url(fd, "instagram"), tiktok: url(fd, "tiktok"), youtube: url(fd, "youtube") }),
  promo: (fd) => ({ enabled: bool(fd, "enabled"), text: locObj(fd, "text", 300), href: url(fd, "href") }),
  whatsapp: (fd) => ({
    general: locObj(fd, "general", 1000), product: locObj(fd, "product", 1000),
    orderIntro: locObj(fd, "orderIntro", 500), wholesaleIntro: locObj(fd, "wholesaleIntro", 500),
  }),
  orders: (fd) => ({ note: locObj(fd, "note", 2000), currency: locObj(fd, "currency", 20) }),
  homeText: (fd) => {
    const keys = ["storyTitle", "storyText", "showcaseTitle", "showcaseSubtitle", "linesTitle", "linesSubtitle", "bestSellersTitle", "kitTitle", "kitText", "whyTitle", "videoTitle", "recipesTitle", "wholesaleTitle", "wholesaleText", "reviewsTitle", "socialTitle", "newsletterTitle", "newsletterText", "aboutBlurb"];
    return Object.fromEntries(keys.map((k) => [k, locObj(fd, k, 600)]));
  },
  seo: (fd) => ({ title: locObj(fd, "title", 200), description: locObj(fd, "description", 400) }),
  tracking: (fd) => ({
    metaPixelId: id(fd, "metaPixelId"), tiktokPixelId: id(fd, "tiktokPixelId"), gaId: id(fd, "gaId"),
    gscVerification: id(fd, "gscVerification"),
  }),
};

/** Content groups editors may change; everything else is owner-only. */
const EDITOR_GROUPS: SettingsGroup[] = ["promo", "homeText"];

export async function saveSettingsAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const group = str(fd, "_group") as SettingsGroup;
  const parse = parsers[group];
  if (!parse) return { ok: false };
  return adminMutation({ role: EDITOR_GROUPS.includes(group) ? undefined : "OWNER", action: "save", entity: `settings.${group}` }, async () => {
    const value = parse(fd) as Prisma.InputJsonValue;
    await db.siteSetting.upsert({ where: { key: group }, update: { value }, create: { key: group, value } });
    return { id: group, message: "Settings saved." };
  });
}
