/**
 * Feras's price list (sent 2026-12-27). EGP per piece, VAT not included, 6 pieces per carton.
 * The site shows it from here on previews (src/lib/price-overlay.ts), because previews share the live database and must not write to it.
 * The first production deployment loads it into the database once (loadPriceList in seed.ts); from then on prices are edited in the admin.
 * Assumed matches, still to be confirmed: Red Berry = raspberry, Dark Chocolate = chocolate topping, Lotus Cream = cinnamon-biscuit topping.
 */
import type { P } from "./seed-data";

export const PIECES_PER_CARTON = 6;

/** Size of one piece per line. `ml` is what the cup-cost calculator works with; the frappé powder is sold by weight. */
export const SIZES: Record<string, { ar: string; en: string; ml?: number }> = {
  syrups: { ar: "1 لتر", en: "1 L", ml: 1000 },
  "pure-sauces": { ar: "1.25 لتر", en: "1.25 L", ml: 1250 },
  toppings: { ar: "1.25 لتر", en: "1.25 L", ml: 1250 },
  "frappe-mix": { ar: "علبة 1 كيلو", en: "1 kg can" },
};

const all = (price: number, slugs: string[]) => Object.fromEntries(slugs.map((s) => [s, price]));

export const PRICES: Record<string, Record<string, number>> = {
  syrups: all(180, [
    "banana", "blackberry", "blue-cotton-candy", "blue-curacao", "blueberry", "bubble-gum", "butterscotch", "candy",
    "caramel", "cherry", "chocolate", "grape", "hazelnut", "lemon", "mango", "peach",
    "pineapple", "raspberry", "strawberry", "sugar-cane", "toasted-marshmallow", "vanilla",
  ]),
  "pure-sauces": all(190, [
    "banana", "blackberry", "blueberry", "coconut", "green-apple", "guava",
    "kiwi", "lemon", "lychee", "mango", "passion-fruit", "peach",
    "pineapple", "pink-guava", "raspberry", "strawberry", "watermelon",
  ]),
  toppings: all(180, ["white-chocolate", "chocolate", "cinnamon-biscuit", "caramel"]),
  "frappe-mix": { chocolate: 320, coffee: 310, vanilla: 250 },
};

/** Products on the price list that the catalogue did not have yet. */
export const NEW_PRODUCTS: Record<string, P[]> = {
  syrups: [
    { slug: "caramel", ar: "كراميل", en: "Caramel", color: "#B8742A", tastes: ["sweet-creamy"], uses: ["coffee", "frappe", "milkshake"] },
    { slug: "chocolate", ar: "شوكولاتة", en: "Chocolate", color: "#4E2A1E", tastes: ["sweet-creamy"], uses: ["coffee", "frappe", "milkshake"] },
    { slug: "banana", ar: "موز", en: "Banana", color: "#F2CF4A", tastes: ["fruity", "tropical"], uses: ["milkshake", "smoothie"] },
    { slug: "pineapple", ar: "أناناس", en: "Pineapple", color: "#FDD835", tastes: ["tropical", "fruity"], uses: ["mojito", "juice", "smoothie"] },
    { slug: "blackberry", ar: "توت أسود", en: "Blackberry", color: "#5E3A8C", tastes: ["fruity"], uses: ["mojito", "lemonade", "smoothie"] },
    { slug: "bubble-gum", ar: "بابل جم", en: "Bubble Gum", color: "#EC4899", tastes: ["sweet-creamy"], uses: ["milkshake", "soda"] },
    { slug: "blue-cotton-candy", ar: "غزل بنات أزرق", en: "Blue Cotton Candy", color: "#5BB8F0", tastes: ["sweet-creamy"], uses: ["milkshake", "soda"] },
    { slug: "butterscotch", ar: "باترسكوتش", en: "Butterscotch", color: "#C98A2E", tastes: ["sweet-creamy"], uses: ["coffee", "frappe", "milkshake"] },
    { slug: "candy", ar: "كاندي", en: "Candy", color: "#F06292", tastes: ["sweet-creamy"], uses: ["milkshake", "soda"] },
    { slug: "grape", ar: "عنب", en: "Grape", color: "#6A1B9A", tastes: ["fruity"], uses: ["soda", "mojito", "juice"] },
    { slug: "lemon", ar: "ليمون", en: "Lemon", color: "#F4D03F", tastes: ["citrus-mint"], uses: ["lemonade", "mojito", "tea"] },
  ],
  "pure-sauces": [
    { slug: "banana", ar: "موز", en: "Banana", color: "#F2CF4A", tastes: ["fruity", "tropical"], uses: ["milkshake", "smoothie"] },
    { slug: "raspberry", ar: "توت أحمر", en: "Raspberry", color: "#C2185B", tastes: ["fruity"], uses: ["smoothie", "mojito", "cakes"] },
    { slug: "blackberry", ar: "توت أسود", en: "Blackberry", color: "#5E3A8C", tastes: ["fruity"], uses: ["smoothie", "yogurt", "cakes"] },
    { slug: "guava", ar: "جوافة", en: "Guava", color: "#B9CC6A", tastes: ["tropical", "fruity"], uses: ["juice", "smoothie"] },
    { slug: "pink-guava", ar: "جوافة وردي", en: "Pink Guava", color: "#F0788C", tastes: ["tropical", "fruity"], uses: ["juice", "smoothie", "mojito"] },
    { slug: "lychee", ar: "ليتشي", en: "Lychee", color: "#F3B6C0", tastes: ["tropical", "fruity"], uses: ["mojito", "tea", "soda"] },
    { slug: "lemon", ar: "ليمون", en: "Lemon", color: "#F4D03F", tastes: ["citrus-mint"], uses: ["lemonade", "mojito", "soda"] },
  ],
};
