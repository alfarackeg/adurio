import Image from "next/image";

/** Cut-out ingredient photos in public/ingredients that float around the bottles. */
export type FruitKind =
  | "strawberry" | "strawberry-half" | "raspberry" | "blueberry" | "blueberries" | "cherry" | "kiwi" | "kiwi-half"
  | "mango" | "mango-cubes" | "peach" | "pineapple" | "watermelon" | "coconut" | "passion-fruit" | "pomegranate" | "green-apple"
  | "lemon" | "lime" | "mint" | "mint-leaf" | "sugar" | "sugar-cane" | "ice" | "ice-cubes"
  | "almond" | "hazelnut" | "pistachio" | "coffee-bean" | "coffee-beans" | "chocolate" | "chocolate-curl" | "white-chocolate"
  | "caramel" | "caramel-stack" | "cinnamon" | "cinnamon-biscuit" | "vanilla" | "marshmallow" | "marshmallows" | "toasted-marshmallow";

/**
 * What each flavour is made of. A flavour only ever shows its own ingredients, never a lookalike.
 * First match wins, so the longer names come first ("white-chocolate" before "chocolate").
 */
const FLAVOURS: [string, FruitKind[]][] = [
  ["mixberr", ["strawberry", "blueberries", "raspberry"]],
  ["strawberr", ["strawberry", "strawberry-half"]],
  ["raspberr", ["raspberry"]],
  ["blueberr", ["blueberries", "blueberry"]],
  ["cherr", ["cherry"]],
  ["kiwi-lemonade", ["kiwi", "lemon", "kiwi-half"]],
  ["kiwi", ["kiwi", "kiwi-half"]],
  ["mango", ["mango", "mango-cubes"]],
  ["peach", ["peach"]],
  ["pina-colada", ["pineapple", "coconut"]],
  ["pineapple", ["pineapple"]],
  ["watermelon", ["watermelon"]],
  ["passion", ["passion-fruit"]],
  ["pomegranate", ["pomegranate"]],
  ["apple", ["green-apple"]],
  ["coconut", ["coconut"]],
  ["sweet-and-sour", ["lemon", "lime"]],
  ["mojito", ["mint", "lime", "ice"]],
  ["mint", ["mint", "mint-leaf"]],
  ["sugar-cane", ["sugar-cane", "sugar"]],
  ["toasted-marshmallow", ["toasted-marshmallow", "marshmallow"]],
  ["marshmallow", ["marshmallows", "marshmallow"]],
  ["cinnamon", ["cinnamon-biscuit", "cinnamon"]],
  ["white-chocolate", ["white-chocolate"]],
  ["caramel", ["caramel", "caramel-stack"]],
  ["chocolate", ["chocolate", "chocolate-curl"]],
  ["coffee", ["coffee-beans", "coffee-bean"]],
  ["vanilla", ["vanilla"]],
  ["almond", ["almond"]],
  ["hazelnut", ["hazelnut"]],
  ["pistachio", ["pistachio"]],
  ["curacao", ["ice", "ice-cubes"]],
  ["triple-sec", ["ice", "ice-cubes"]],
  ["cola", ["ice", "ice-cubes"]],
  ["energy", ["ice", "ice-cubes"]],
];

/** Six pieces for a product or recipe, taken in turns from its ingredients. Empty when there is no photo that fits. */
export function fruitsFor(name: string): FruitKind[] {
  const key = name.toLowerCase();
  const kinds = FLAVOURS.find(([k]) => key.includes(k))?.[1] ?? [];
  return kinds.length ? Array.from({ length: 6 }, (_, i) => kinds[i % kinds.length]) : [];
}

export function Fruit({ kind, size, eager }: { kind: FruitKind; size: number; eager?: boolean }) {
  return <Image src={`/ingredients/${kind}.webp`} alt="" width={size} height={size} loading={eager ? "eager" : "lazy"} draggable={false} className="max-w-none" />;
}
