/**
 * Config-driven editors for simple lists. Used by both the client editor (rendering)
 * and the server actions (validation): only fields listed here can be written.
 */
export type FieldDef =
  | { name: string; type: "text" | "textarea" | "url"; label: string; hint?: string; required?: boolean; dir?: "ltr" | "rtl" }
  | { name: string; type: "localized" | "localizedMultiline" | "localizedMarkdown"; label: string; hint?: string; required?: boolean }
  | { name: string; type: "number"; label: string; hint?: string; min?: number; max?: number }
  | { name: string; type: "toggle"; label: string; hint?: string; default?: boolean }
  | { name: string; type: "color"; label: string; default?: string }
  | { name: string; type: "image" | "video"; label: string; hint?: string }
  | { name: string; type: "select"; label: string; options: { value: string; label: string }[]; default?: string };

export type CollectionDef = {
  model: "heroSlide" | "valueCard" | "bundleTier" | "video" | "socialImage" | "faqItem" | "review" | "tasteGroup";
  /** Field used as the list item's title (a localized base name or a plain field) */
  titleField: string;
  fields: FieldDef[];
  sortable: boolean;
  orderBy?: Record<string, "asc" | "desc">;
};

export const collections = {
  heroSlides: {
    model: "heroSlide", titleField: "title", sortable: true,
    fields: [
      { name: "title", type: "localized", label: "Title", required: true },
      { name: "subtitle", type: "localizedMultiline", label: "Subtitle" },
      { name: "buttonText", type: "localized", label: "Button text" },
      { name: "buttonHref", type: "text", label: "Button link", dir: "ltr", hint: "/products, /recipes, /wholesale or https://…" },
      { name: "image", type: "image", label: "Image" },
      { name: "animated", type: "toggle", label: "Use animated bottles", default: true },
      { name: "bgColor", type: "color", label: "Background color", default: "#EB5435" },
      { name: "active", type: "toggle", label: "Active", default: true },
    ],
  },
  valueCards: {
    model: "valueCard", titleField: "title", sortable: true,
    fields: [
      { name: "icon", type: "select", label: "Icon", default: "drop", options: [
        { value: "drop", label: "💧" }, { value: "store", label: "🏪" }, { value: "cup", label: "🥤" }, { value: "spark", label: "✨" },
        { value: "leaf", label: "🌿" }, { value: "truck", label: "🚚" }, { value: "heart", label: "❤" }, { value: "star", label: "⭐" },
      ] },
      { name: "title", type: "localized", label: "Title", required: true },
      { name: "text", type: "localizedMultiline", label: "Text" },
    ],
  },
  bundleTiers: {
    model: "bundleTier", titleField: "label", sortable: false, orderBy: { minItems: "asc" },
    fields: [
      { name: "minItems", type: "number", label: "Minimum items", min: 1, max: 1000 },
      { name: "percentOff", type: "number", label: "Discount %", min: 1, max: 90 },
      { name: "label", type: "localized", label: "Label" },
    ],
  },
  videos: {
    model: "video", titleField: "title", sortable: true,
    fields: [
      { name: "title", type: "localized", label: "Title" },
      { name: "url", type: "video", label: "Video URL (MP4, Instagram, TikTok or YouTube)" },
      { name: "poster", type: "image", label: "Poster image" },
      { name: "active", type: "toggle", label: "Active", default: true },
    ],
  },
  socialImages: {
    model: "socialImage", titleField: "alt", sortable: true,
    fields: [
      { name: "url", type: "image", label: "Image" },
      { name: "link", type: "url", label: "Link", dir: "ltr" },
      { name: "alt", type: "text", label: "Alt text" },
      { name: "active", type: "toggle", label: "Active", default: true },
    ],
  },
  faq: {
    model: "faqItem", titleField: "question", sortable: true,
    fields: [
      { name: "question", type: "localized", label: "Question", required: true },
      { name: "answer", type: "localizedMultiline", label: "Answer", required: true },
      { name: "active", type: "toggle", label: "Active", default: true },
    ],
  },
  reviews: {
    model: "review", titleField: "name", sortable: true,
    fields: [
      { name: "name", type: "text", label: "Name", required: true },
      { name: "subtitle", type: "text", label: "Café / city (optional)" },
      { name: "text", type: "textarea", label: "Text", required: true },
      { name: "locale", type: "select", label: "Review language", default: "ar", options: [{ value: "ar", label: "Arabic" }, { value: "en", label: "English" }] },
      { name: "rating", type: "number", label: "Rating (optional, 1–5)", min: 1, max: 5 },
      { name: "photo", type: "image", label: "Photo (optional)" },
      { name: "approved", type: "toggle", label: "Approved", default: false },
    ],
  },
  tasteGroups: {
    model: "tasteGroup", titleField: "name", sortable: true,
    fields: [
      { name: "name", type: "localized", label: "Name", required: true },
      { name: "slug", type: "text", label: "Slug (URL)", dir: "ltr", required: true, hint: "Lowercase English letters, numbers and dashes." },
    ],
  },
} satisfies Record<string, CollectionDef>;

export type CollectionKey = keyof typeof collections;
