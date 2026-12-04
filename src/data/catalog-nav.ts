/**
 * Product lines and taste groups used by navigation and category tiles.
 * Phase 3 moves these into the database (Category / TasteGroup), editable in the admin.
 * `color` is the tile's flavor color (catalogue data, not a theme token).
 */
export const productLines = [
  { slug: "syrups", key: "syrups", color: "#2F6FD6" },
  { slug: "pure-sauces", key: "pureSauces", color: "#D8343F" },
  { slug: "toppings", key: "toppings", color: "#6B3A1E" },
  { slug: "frappe-mix", key: "frappeMix", color: "#C9A27A" },
] as const;

export const tasteGroups = [
  { slug: "fruity", key: "fruity" },
  { slug: "citrus-mint", key: "citrusMint" },
  { slug: "coffee-nutty", key: "coffeeNutty" },
  { slug: "sweet-creamy", key: "sweetCreamy" },
  { slug: "tropical", key: "tropical" },
  { slug: "mocktail-bar", key: "mocktailBar" },
] as const;

/** Flavor names for the marquee strip (from the product list; icons come in phase 2). */
export const marqueeFlavors = [
  { key: "blueCuracao", color: "#1E88E5" },
  { key: "strawberry", color: "#E53935" },
  { key: "mango", color: "#FFA000" },
  { key: "kiwi", color: "#7CB342" },
  { key: "caramel", color: "#B8742A" },
  { key: "mojito", color: "#43A047" },
  { key: "passionFruit", color: "#F9A825" },
  { key: "hazelnut", color: "#8D6E63" },
  { key: "pistachio", color: "#9CCC65" },
  { key: "watermelon", color: "#EF5350" },
] as const;
