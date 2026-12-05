import type { ColorTokens } from "@/theme/tokens";

export type Localized = { ar: string; en: string };
const L = (ar: string, en: string): Localized => ({ ar, en });

/**
 * Every editable site-wide setting. Stored in the `SiteSetting` table (one row per group)
 * and edited from the admin. The values below are the defaults used when a group is not saved yet.
 */
export type SiteSettings = {
  brand: {
    name: Localized;
    tagline: Localized;
    /** Heritage line shown in the intro, hero and footer, e.g. "Since 1882". */
    since: Localized;
    /** Logo files (placeholder SVGs until a real logo is uploaded in the admin). */
    logo: { light: Localized; dark: Localized; mark: string; markDark: string };
    ogImage: string;
    /** Color overrides on top of src/theme/tokens.ts */
    colors: Partial<ColorTokens>;
  };
  contact: {
    phone: string;
    /** International format, digits only, e.g. 2010xxxxxxxx */
    whatsapp: string;
    email: string;
    address: Localized;
    hours: Localized;
    /** Google Maps "embed a map" src URL */
    mapEmbedUrl: string;
  };
  social: { facebook: string; instagram: string; tiktok: string; youtube: string };
  promo: { enabled: boolean; text: Localized; href: string };
  whatsapp: {
    /** Generic "chat with us" message */
    general: Localized;
    /** Single product. Placeholders: {product} {size} {qty} {url} */
    product: Localized;
    /** Order-list intro line placed before the items */
    orderIntro: Localized;
    /** Wholesale quote intro */
    wholesaleIntro: Localized;
  };
  orders: {
    /** Shown on the order page (e.g. delivery areas, minimum order). Empty = hidden. */
    note: Localized;
    currency: Localized;
  };
  homeText: {
    storyTitle: Localized;
    storyText: Localized;
    showcaseTitle: Localized;
    showcaseSubtitle: Localized;
    linesTitle: Localized;
    linesSubtitle: Localized;
    bestSellersTitle: Localized;
    kitTitle: Localized;
    kitText: Localized;
    whyTitle: Localized;
    videoTitle: Localized;
    recipesTitle: Localized;
    wholesaleTitle: Localized;
    wholesaleText: Localized;
    reviewsTitle: Localized;
    socialTitle: Localized;
    newsletterTitle: Localized;
    newsletterText: Localized;
    aboutBlurb: Localized;
  };
  seo: {
    title: Localized;
    description: Localized;
  };
  tracking: {
    metaPixelId: string;
    tiktokPixelId: string;
    gaId: string;
    gscVerification: string;
  };
};

export type SettingsGroup = keyof SiteSettings;

const env = (key: string) => process.env[key]?.trim() ?? "";

export function defaultSettings(): SiteSettings {
  return {
    brand: {
      name: L("أدوريو", "Adurio"),
      tagline: L("تذوق سحر الطبيعة", "Moments of Nature"),
      since: L("منذ ١٨٨٢", "Since 1882"),
      logo: {
        light: L("/brand/logo-ar.svg", "/brand/logo-en.svg"),
        dark: L("/brand/logo-ar-dark.svg", "/brand/logo-en-dark.svg"),
        mark: "/brand/logo-mark.svg",
        markDark: "/brand/logo-mark-dark.svg",
      },
      ogImage: "/brand/og-default.png",
      colors: {},
    },
    contact: {
      phone: env("CONTACT_PHONE") || "01101075493",
      whatsapp: (env("CONTACT_WHATSAPP") || "201101075493").replace(/\D/g, ""),
      email: env("CONTACT_EMAIL"),
      address: L("العبور، جمعية المهندسين العرب، طريق ٦ تقاطع طريق ١١", "Al-Obour, Arab Engineers Association, Road 6, intersection with Road 11"),
      hours: L("", ""),
      mapEmbedUrl: "",
    },
    social: { facebook: "", instagram: "", tiktok: "", youtube: "" },
    promo: {
      enabled: true,
      text: L("اطلب الآن على واتساب أو بالتليفون", "Order now on WhatsApp or by phone"),
      href: "",
    },
    whatsapp: {
      general: L("أهلًا أدوريو، عايز أستفسر عن منتجاتكم.", "Hello Adurio, I'd like to ask about your products."),
      product: L(
        "أهلًا أدوريو، عايز أطلب:\n{product} {size} × {qty}\n{url}",
        "Hello Adurio, I'd like to order:\n{product} {size} × {qty}\n{url}",
      ),
      orderIntro: L("أهلًا أدوريو، ده طلبي:", "Hello Adurio, here is my order:"),
      wholesaleIntro: L("أهلًا أدوريو، عايز أسعار الجملة:", "Hello Adurio, I'd like wholesale prices:"),
    },
    orders: {
      note: L("", ""),
      currency: L("ج.م", "EGP"),
    },
    homeText: {
      linesTitle: L("اختار الخط بتاعك", "Pick your line"),
      linesSubtitle: L("أربع خطوط منتجات لكل مشروب وكل حلو", "Four product lines for every drink and every dessert"),
      bestSellersTitle: L("الأكثر طلبًا", "Best sellers"),
      storyTitle: L("منذ ١٨٨٢ وشغفنا واحد: نكهة تحوّل كل كوباية للحظة من سحر الطبيعة.", "Since 1882, one obsession: flavour that turns every cup into a moment of nature."),
      storyText: L("سيرب وصوص فواكه وتوبينج وفرابيه ميكس، معمولين للكافيهات والمطاعم والبيت.", "Syrups, pure fruit sauces, toppings and frappé mixes, made for cafés, restaurants and home."),
      showcaseTitle: L("اختار نكهتك", "Choose your flavour"),
      showcaseSubtitle: L("اضغط على أي نكهة وشوفها بتنور", "Tap a flavour and watch it come alive"),
      kitTitle: L("جهّز طقم الكافيه بتاعك", "Build your café kit"),
      kitText: L(
        "اختار النكهات والكميات وابعت القائمة كلها في رسالة واتساب واحدة.",
        "Pick your flavors and quantities and send the whole list in one WhatsApp message.",
      ),
      whyTitle: L("ليه أدوريو؟", "Why Adurio?"),
      videoTitle: L("شوف أدوريو في الكوباية", "See it in action"),
      recipesTitle: L("وصفات تعملها النهارده", "Recipes to make today"),
      wholesaleTitle: L("عندك كافيه أو مطعم؟", "Running a café or restaurant?"),
      wholesaleText: L(
        "اطلب أسعار الجملة وخلّي فريقنا يساعدك تختار النكهات المناسبة لقائمتك.",
        "Request wholesale prices and let our team help you choose the right flavors for your menu.",
      ),
      reviewsTitle: L("قالوا عن أدوريو", "What people say"),
      socialTitle: L("تابعنا على إنستجرام", "Follow us on Instagram"),
      newsletterTitle: L("خليك أول من يعرف العروض", "Be the first to hear about offers"),
      newsletterText: L("سيب رقمك أو إيميلك وهنبعتلك العروض الجديدة.", "Leave your phone or email and we’ll send you new offers."),
      aboutBlurb: L(
        "أدوريو: سيرب نكهات وصوص فواكه وتوبينج وفرابيه ميكس للكافيهات والمطاعم والبيت.",
        "Adurio makes flavor syrups, fruit pure sauces, toppings and frappé mixes for cafés, restaurants and home.",
      ),
    },
    seo: {
      title: L("أدوريو | سيرب نكهات وصوصات للكافيهات والبيت", "Adurio | Flavor syrups & sauces for cafés and home"),
      description: L(
        "أدوريو: سيرب نكهات، صوص فواكه، صوص توبينج وفرابيه ميكس للكافيهات والمطاعم ومحلات العصير والحلويات، وللبيت كمان. اطلب على واتساب أو بالتليفون.",
        "Adurio flavor syrups, fruit pure sauces, dessert toppings and frappé mixes for cafés, restaurants, juice bars, dessert shops and home. Order on WhatsApp or by phone.",
      ),
    },
    tracking: { metaPixelId: "", tiktokPixelId: "", gaId: "", gscVerification: "" },
  };
}

export const settingsGroups = Object.keys(defaultSettings()) as SettingsGroup[];

/** Public site URL: NEXT_PUBLIC_SITE_URL, else the Vercel production domain, else localhost. */
export const siteUrl = () =>
  (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
    "http://localhost:3000"
  ).replace(/\/$/, "");

export const loc = (v: Localized | undefined, locale: string) => (v ? (locale === "ar" ? v.ar : v.en) || "" : "");
