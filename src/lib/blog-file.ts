/**
 * Reads an article from a .md file: the block between --- lines at the top (title, description, slug…), then the text.
 * Everything in the block is optional; what is missing is taken from the text itself. Used by the dashboard's upload and by the seed.
 */
export type BlogFile = {
  locale: "ar" | "en";
  title: string;
  excerpt: string;
  seoTitle: string;
  slug: string;
  cover: string;
  /** yyyy-mm-dd, or empty */
  date: string;
  products: string[];
  recipes: string[];
  body: string;
};

const KEYS: Record<string, string> = {
  title: "title", العنوان: "title", عنوان: "title",
  description: "excerpt", excerpt: "excerpt", summary: "excerpt", metadescription: "excerpt", seodescription: "excerpt", الوصف: "excerpt", وصف: "excerpt",
  seotitle: "seoTitle", metatitle: "seoTitle", عنوانجوجل: "seoTitle",
  slug: "slug", url: "slug", permalink: "slug", الرابط: "slug", رابط: "slug",
  cover: "cover", image: "cover", coverimage: "cover", الصورة: "cover", صورة: "cover",
  date: "date", publishedat: "date", التاريخ: "date", تاريخ: "date",
  products: "products", المنتجات: "products", منتجات: "products",
  recipes: "recipes", الوصفات: "recipes", وصفات: "recipes",
  lang: "locale", language: "locale", locale: "locale", اللغة: "locale",
};

const unquote = (s: string) => s.trim().replace(/^(["'])([\s\S]*)\1$/, "$2").trim();
const plain = (s: string) => s.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*`>#|]/g, "").replace(/\s+/g, " ").trim();
const items = (s: string) => s.replace(/^\[|\]$/g, "").split(/[,،\n]/).map(unquote).filter(Boolean);

/** Cuts at a word, for descriptions. */
export function clip(s: string, max: number) {
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > max * 0.6 ? cut.lastIndexOf(" ") : undefined).replace(/[\s،,.:؛;-]+$/, "")}…`;
}

export const toSlug = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "");

/** "https://…/ar/products/syrups/vanilla", "/products/syrups/vanilla" or "syrups/vanilla" → "syrups/vanilla". */
const productKey = (s: string) => /([a-z0-9-]+\/[a-z0-9-]+)\/?$/.exec(s.trim())?.[1] ?? "";
const recipeKey = (s: string) => /([a-z0-9-]+)\/?$/.exec(s.trim())?.[1] ?? "";
const linked = (body: string, re: RegExp) => [...new Set([...body.matchAll(re)].map((m) => m[1]))];

export function parseBlogFile(source: string, fileName = ""): BlogFile {
  let text = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").trim();
  // Chat assistants often wrap the whole file in a code block.
  const fenced = /^```(?:markdown|md)?\n([\s\S]*)\n```$/i.exec(text);
  if (fenced) text = fenced[1].trim();

  const meta: Record<string, string> = {};
  const block = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(text);
  if (block) {
    text = text.slice(block[0].length).trim();
    let key = "";
    for (const line of block[1].split("\n")) {
      const m = /^([^\s:#-][^:]*):\s*(.*)$/.exec(line);
      if (m) {
        key = KEYS[m[1].toLowerCase().replace(/[\s_-]/g, "")] ?? "";
        if (key) meta[key] = /^[>|][+-]?$/.test(m[2].trim()) ? "" : m[2].trim();
      } else if (key && line.trim()) {
        // "- item" lines of a list, or the next line of a long text
        const item = /^\s*-\s+(.*)$/.exec(line)?.[1];
        meta[key] = [meta[key], item ?? line.trim()].filter(Boolean).join(item === undefined ? " " : "\n");
      }
    }
  }

  const h1 = /^#\s+(.+)$/m.exec(text);
  const opensWithH1 = h1 && !text.slice(0, h1.index).trim();
  const title = unquote(meta.title ?? "") || (opensWithH1 ? plain(h1[1]) : "");
  if (opensWithH1) text = text.slice(h1.index + h1[0].length).trim();

  const firstPara = text.split(/\n\s*\n/).map((p) => p.trim()).find((p) => p && !/^(#|!\[|\||[-*+]\s|\d+[.)]\s|>|---)/.test(p)) ?? "";
  const letters = `${title} ${text}`;
  const arabic = (letters.match(/[\u0600-\u06FF]/g) ?? []).length, latin = (letters.match(/[a-z]/gi) ?? []).length;
  const locale = /^(ar|عرب)/i.test(unquote(meta.locale ?? "")) ? "ar" : /^(en|إنج|انج)/i.test(unquote(meta.locale ?? "")) ? "en" : arabic >= latin / 2 ? "ar" : "en";
  const fromName = toSlug(fileName.replace(/\.[^.]+$/, "").replace(/[._-](ar|en)$/i, ""));

  return {
    locale, title,
    excerpt: unquote(meta.excerpt ?? "") || clip(plain(firstPara), 155),
    seoTitle: unquote(meta.seoTitle ?? ""),
    slug: toSlug(unquote(meta.slug ?? "").replace(/\/+$/, "").split("/").pop() ?? "") || (locale === "en" ? toSlug(title) : "") || (/^(blog|post|article|untitled|document)?-?\d*$/.test(fromName) ? "" : fromName),
    cover: unquote(meta.cover ?? ""),
    date: /^\d{4}-\d{2}-\d{2}/.exec(unquote(meta.date ?? ""))?.[0] ?? "",
    products: meta.products ? items(meta.products).map(productKey).filter(Boolean) : linked(text, /\/products\/([a-z0-9-]+\/[a-z0-9-]+)(?=[)\s?#/])/g),
    recipes: meta.recipes ? items(meta.recipes).map(recipeKey).filter(Boolean) : linked(text, /\/recipes\/([a-z0-9-]+)(?=[)\s?#/])/g),
    body: text,
  };
}
