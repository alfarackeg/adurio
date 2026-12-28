import type { Localized } from "@/config/site";

/** What a visitor may be making. Products are matched by the "Best used in" text typed in the admin, so nothing has to be tagged twice. */
export const USES: { slug: string; name: Localized; match: RegExp; pick: string }[] = [
  { slug: "coffee", name: { ar: "قهوة ولاتيه", en: "Coffee & lattes" }, match: /coffee|latte|mocha|cappuccino|macchiato|cold brew|affogato|steamer|hot choc|قهوة|لاتيه|موكا|كابتشينو|هوت شوك/i, pick: "syrups/hazelnut" },
  { slug: "mojito", name: { ar: "موهيتو وموكتيل", en: "Mojitos & mocktails" }, match: /mojito|mocktail|margarita|\bsour\b|موهيتو|موكتيل/i, pick: "syrups/mojito" },
  { slug: "soda", name: { ar: "صودا وليمونادة", en: "Sodas & lemonade" }, match: /soda|sparkling|lemonade|limeade|\bcola\b|tonic|\bpop\b|fizz|\btea\b|صودا|فوارة|ليمونادة|شاي/i, pick: "syrups/blue-curacao" },
  { slug: "shakes", name: { ar: "ميلك شيك وسموزي", en: "Milkshakes & smoothies" }, match: /milkshake|shake|smoothie|\bmilk$|ميلك شيك|سموزي/i, pick: "syrups/strawberry" },
  { slug: "juice", name: { ar: "عصاير فريش", en: "Fresh juices" }, match: /juice|عصائر|عصاير/i, pick: "syrups/mango" },
  { slug: "frappe", name: { ar: "فرابيه", en: "Frappés" }, match: /frapp|فرابيه/i, pick: "frappe-mix/coffee" },
  { slug: "ice-cream", name: { ar: "آيس كريم", en: "Ice cream" }, match: /ice.cream|affogato|float|sundae|آيس كريم/i, pick: "toppings/caramel" },
  { slug: "desserts", name: { ar: "وافل وكيك", en: "Waffles & cakes" }, match: /waffle|cake|parfait|وافل|كيك|بارفيه/i, pick: "toppings/chocolate" },
];

export const usesOf = (en: string, ar: string) => USES.filter((u) => u.match.test(en || ar)).map((u) => u.slug);
