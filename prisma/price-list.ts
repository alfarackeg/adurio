/**
 * Feras's price list (sent 2026-12-27). EGP per piece, VAT not included, 6 pieces per carton.
 * The site shows it from here on previews (src/lib/price-overlay.ts), because previews share the live database and must not write to it.
 * The first production deployment loads it into the database once (loadPriceList in seed.ts); from then on prices are edited in the admin.
 * Products missing from the list got their line's price on 2026-12-28; their size and carton are assumed to be their line's too.
 * Matches confirmed by Feras on 2026-12-28, as was the 1.25 L topping size: Red Berry = raspberry, Dark Chocolate = chocolate topping, Lotus Cream = cinnamon-biscuit topping.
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
    // Not on the list. Feras (2026-12-28): every syrup is 180.
    "almond", "cafe-coffee", "coconut", "cola", "energy", "green-mint", "mojito", "passion-fruit", "pina-colada", "pistachio",
    "pomegranate", "sweet-and-sour", "triple-sec", "watermelon", "white-mint",
    // Added on 2026-12-28 from the labels Feras sent.
    "chocolate-cookies", "cinnamon", "popcorn",
  ]),
  "pure-sauces": all(190, [
    "banana", "blackberry", "blueberry", "coconut", "green-apple",
    "kiwi", "lemon", "mango", "passion-fruit", "peach",
    "pineapple", "raspberry", "strawberry", "watermelon",
    // Not on the list: one price for every puree.
    "cherry", "mixberry",
  ]),
  toppings: all(180, [
    "white-chocolate", "chocolate", "cinnamon-biscuit", "caramel",
    // Not on the list. Feras (2026-12-28): every sauce is 180.
    "blueberry", "borio", "pistachio", "strawberry",
  ]),
  "frappe-mix": { chocolate: 320, coffee: 310, vanilla: 250 },
};

/** Products on the price list that the catalogue did not have yet. */
/**
 * Best sellers on the home page, in order. Blueberry, passion fruit, mojito, blue curaçao and peach were picked by Feras (2026-12-28);
 * vanilla, caramel and hazelnut are the usual top coffee flavours in shop rankings (WebstaurantStore, Galaxus). Not Adurio's own sales figures.
 * Loaded like the prices: from here on previews, once into the database (the admin's Featured star) on production.
 */
export const BEST_SELLERS = [
  "pure-sauces/blueberry", "pure-sauces/passion-fruit", "syrups/mojito", "syrups/blue-curacao",
  "syrups/peach", "syrups/vanilla", "syrups/caramel", "syrups/hazelnut",
];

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
    { slug: "cinnamon", ar: "قرفة", en: "Cinnamon", color: "#C8713A", tastes: ["coffee-nutty"], uses: ["coffee", "hotChoc", "cakes"] },
    { slug: "popcorn", ar: "فشار", en: "Popcorn", color: "#F4C842", tastes: ["sweet-creamy"], uses: ["coffee", "frappe", "milkshake"] },
    { slug: "chocolate-cookies", ar: "كوكيز الشوكولاتة", en: "Chocolate Cookies", color: "#7A4A2E", tastes: ["sweet-creamy"], uses: ["coffee", "frappe", "milkshake"] },
  ],
  "pure-sauces": [
    { slug: "banana", ar: "موز", en: "Banana", color: "#F2CF4A", tastes: ["fruity", "tropical"], uses: ["milkshake", "smoothie"] },
    { slug: "raspberry", ar: "توت أحمر", en: "Raspberry", color: "#C2185B", tastes: ["fruity"], uses: ["smoothie", "mojito", "cakes"] },
    { slug: "blackberry", ar: "توت أسود", en: "Blackberry", color: "#5E3A8C", tastes: ["fruity"], uses: ["smoothie", "yogurt", "cakes"] },
    { slug: "lemon", ar: "ليمون", en: "Lemon", color: "#F4D03F", tastes: ["citrus-mint"], uses: ["lemonade", "mojito", "soda"] },
  ],
};
