import type { ColorTokens } from "@/theme/tokens";

export type Localized = { ar: string; en: string };

export type SiteSettings = {
  brand: {
    name: Localized;
    tagline: Localized;
    /** Logo files. Replace by uploading in the admin (phase 5) — placeholders for now. */
    logo: { light: Localized; dark: Localized; mark: string; markDark: string };
    /** Color overrides on top of src/theme/tokens.ts (set from admin "Brand" settings). */
    colors: Partial<ColorTokens>;
  };
  contact: {
    /** Display phone, e.g. "+20 10 0000 0000". Empty = hidden. */
    phone: string;
    /** WhatsApp number in international format, digits only, e.g. "201000000000". Empty = hidden. */
    whatsapp: string;
    email: string;
    address: Localized;
    hours: Localized;
    mapEmbedUrl: string;
  };
  social: { facebook: string; instagram: string; tiktok: string };
  promo: { enabled: boolean; text: Localized; href: string };
};

const env = (key: string) => process.env[key]?.trim() ?? "";

/**
 * Defaults used until the admin dashboard and database exist (phase 3/5).
 * Contact details can be pre-filled through env vars so previews can show
 * the WhatsApp / call buttons; nothing here is invented.
 */
export function defaultSettings(): SiteSettings {
  const whatsapp = env("CONTACT_WHATSAPP").replace(/\D/g, "");
  const phone = env("CONTACT_PHONE");
  return {
    brand: {
      name: { ar: "أدوريو", en: "Adurio" },
      tagline: { ar: "تذوق سحر الطبيعة", en: "Moments of Nature" },
      logo: {
        light: { ar: "/brand/logo-ar.svg", en: "/brand/logo-en.svg" },
        dark: { ar: "/brand/logo-ar-dark.svg", en: "/brand/logo-en-dark.svg" },
        mark: "/brand/logo-mark.svg",
        markDark: "/brand/logo-mark-dark.svg",
      },
      colors: {},
    },
    contact: {
      phone,
      whatsapp,
      email: env("CONTACT_EMAIL"),
      address: { ar: "", en: "" },
      hours: { ar: "", en: "" },
      mapEmbedUrl: "",
    },
    social: { facebook: env("SOCIAL_FACEBOOK"), instagram: env("SOCIAL_INSTAGRAM"), tiktok: env("SOCIAL_TIKTOK") },
    promo: {
      enabled: Boolean(whatsapp || phone),
      text: { ar: "اطلب الآن على واتساب أو بالتليفون", en: "Order now on WhatsApp or by phone" },
      href: "",
    },
  };
}

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
