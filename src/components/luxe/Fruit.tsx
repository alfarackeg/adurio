import Image from "next/image";

/** Cut-out ingredient photos in public/ingredients/fresh (juicy, melting, mid-splash) that float around the bottles. */
export type FruitKind =
  | "banana-slice" | "bananas" | "blackberries" | "blackberry" | "bubble-gum" | "chocolate-drop" | "cookies"
  | "cola-glass" | "orange-peel" | "orange-slice" | "cotton-candy" | "energy-drink" | "popcorn" | "popcorn-2" | "popcorn-3"
  | "popcorn-bucket" | "toffee"
  | "almond" | "blueberries" | "blueberry" | "caramel" | "caramel-ribbon" | "caramel-stack" | "cherry" | "chocolate"
  | "chocolate-curl" | "cinnamon" | "cinnamon-biscuit" | "cinnamon-biscuit-broken" | "coconut" | "coffee-bean"
  | "coffee-beans" | "green-apple" | "hazelnut" | "ice" | "ice-cubes" | "kiwi" | "kiwi-half" | "lemon" | "lime"
  | "mango" | "mango-slices" | "marshmallow" | "mint" | "mint-leaf" | "passion-fruit" | "peach" | "pineapple"
  | "pistachio" | "pomegranate" | "raspberry" | "strawberry" | "strawberry-half" | "sugar" | "sugar-cane"
  | "toasted-marshmallow" | "vanilla" | "watermelon" | "white-chocolate";

/**
 * What each flavour is made of. A flavour only ever shows its own ingredients, never a lookalike.
 * Ice only ever goes beside a real ingredient, never alone (Feras, 2026-12-28).
 * First match wins, so the longer names come first ("white-chocolate" before "chocolate").
 */
const FLAVOURS: [string, FruitKind[]][] = [
  ["popcorn", ["popcorn", "popcorn-bucket", "popcorn-2", "popcorn-3"]],
  ["chocolate-cookies", ["cookies", "cookies", "chocolate-drop"]],
  ["cotton-candy", ["cotton-candy"]],
  ["bubble-gum", ["bubble-gum"]],
  ["butterscotch", ["toffee"]],
  ["blackberr", ["blackberries", "blackberry"]],
  ["banana", ["banana-slice", "bananas"]],
  ["mixberr", ["strawberry", "blueberries", "raspberry"]],
  ["strawberr", ["strawberry", "strawberry-half"]],
  ["raspberr", ["raspberry"]],
  ["blueberr", ["blueberries", "blueberry"]],
  ["cherr", ["cherry"]],
  ["kiwi-lemonade", ["kiwi", "lemon", "kiwi-half"]],
  ["lemon", ["lemon"]],
  ["kiwi", ["kiwi", "kiwi-half"]],
  ["mango", ["mango", "mango-slices"]],
  ["peach", ["peach"]],
  ["pina-colada", ["pineapple", "coconut"]],
  ["pineapple", ["pineapple"]],
  ["watermelon", ["watermelon"]],
  ["passion", ["passion-fruit"]],
  ["pomegranate", ["pomegranate"]],
  ["apple", ["green-apple"]],
  ["coconut", ["coconut"]],
  ["sweet-and-sour", ["lemon", "lime"]],
  ["mojito", ["lime", "ice-cubes", "mint", "ice", "lime", "mint-leaf"]],
  ["mint", ["mint", "mint-leaf"]],
  ["sugar-cane", ["sugar-cane", "sugar"]],
  ["toasted-marshmallow", ["toasted-marshmallow"]],
  ["marshmallow", ["marshmallow"]],
  ["cinnamon-biscuit", ["cinnamon-biscuit-broken", "cinnamon", "cinnamon-biscuit"]],
  ["cinnamon", ["cinnamon"]],
  ["white-chocolate", ["white-chocolate"]],
  ["caramel", ["caramel", "caramel-ribbon", "caramel-stack"]],
  ["chocolate", ["chocolate", "chocolate-curl"]],
  ["coffee", ["coffee-beans", "coffee-bean"]],
  ["vanilla", ["vanilla"]],
  ["almond", ["almond"]],
  ["hazelnut", ["hazelnut"]],
  ["pistachio", ["pistachio"]],
  ["curacao", ["orange-peel", "orange-slice", "ice", "orange-peel", "ice", "orange-peel"]],
  ["triple-sec", ["orange-slice", "orange-peel"]],
  ["cola", ["cola-glass", "cola-glass", "ice-cubes"]],
  ["energy", ["energy-drink"]],
];

/** Six pieces for a product or recipe, taken in turns from its ingredients. Empty when there is no photo that fits. */
export function fruitsFor(name: string): FruitKind[] {
  const key = name.toLowerCase();
  const kinds = FLAVOURS.find(([k]) => key.includes(k))?.[1] ?? [];
  return kinds.length ? Array.from({ length: 6 }, (_, i) => kinds[i % kinds.length]) : [];
}

/**
 * Pieces for a drink made of several flavours, taken in turns: first, second, first, second. With three or more, the rest follow.
 * `name` is the fallback for a recipe with none of our products.
 */
export function mixedFruits(slugs: string[], name: string): FruitKind[] {
  const sets = [...new Set(slugs)].map(fruitsFor).filter((s) => s.length);
  if (!sets.length) return fruitsFor(name);
  return Array.from({ length: 6 }, (_, i) => sets[i % sets.length][Math.floor(i / sets.length)]);
}

export function Fruit({ kind, size, eager }: { kind: FruitKind; size: number; eager?: boolean }) {
  return <Image src={`/ingredients/fresh/${kind}.webp`} alt="" width={size} height={size} loading={eager ? "eager" : "lazy"} draggable={false} className="max-w-none" />;
}
