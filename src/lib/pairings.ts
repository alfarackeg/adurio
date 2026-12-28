import type { ProductCardDTO, RecipeCardDTO } from "./catalog";

/**
 * Flavors that go together, strongest first. Not our own opinion: each pair is used together in published recipes, counted over Monin's
 * recipe library (about 5,800 recipes, read on 2026-12-28) and the recipes in prisma/recipe-list.ts. The more recipes, the earlier in the line.
 */
const PAIRS: Record<string, string> = {
  "almond": "coffee chocolate coconut strawberry raspberry cherry blueberry peach white-chocolate banana caramel pomegranate hazelnut guava lemon toasted-marshmallow vanilla blue-cotton-candy",
  "banana": "coffee coconut caramel strawberry chocolate cherry vanilla almond blackberry toasted-marshmallow blue-curacao pina-colada energy pineapple pistachio white-chocolate mango raspberry",
  "blackberry": "coffee chocolate vanilla mango peach watermelon banana toasted-marshmallow coconut cola green-apple mojito white-chocolate green-mint blueberry raspberry strawberry cherry",
  "blue-cotton-candy": "coconut pomegranate strawberry blueberry almond coffee",
  "blue-curacao": "coconut passion-fruit pina-colada vanilla white-chocolate banana energy mojito peach triple-sec strawberry watermelon grape blueberry pomegranate raspberry sweet-and-sour",
  "blueberry": "coffee white-chocolate pomegranate strawberry almond vanilla green-mint pina-colada raspberry sugar-cane blackberry chocolate coconut lemon passion-fruit energy blue-cotton-candy blue-curacao",
  "borio": "chocolate white-chocolate coconut toasted-marshmallow",
  "bubble-gum": "pina-colada pomegranate strawberry lemon mango",
  "butterscotch": "coffee caramel chocolate cinnamon-biscuit banana",
  "caramel": "coffee chocolate hazelnut banana vanilla cinnamon-biscuit pineapple toasted-marshmallow green-apple white-chocolate almond raspberry coconut passion-fruit peach butterscotch energy white-mint",
  "cherry": "coffee vanilla chocolate coconut almond cola banana lemon pomegranate green-apple peach white-chocolate green-mint energy grape strawberry passion-fruit blackberry",
  "chocolate": "coffee caramel coconut toasted-marshmallow white-mint strawberry cinnamon-biscuit hazelnut raspberry almond pistachio cherry blackberry banana mojito pineapple green-mint passion-fruit",
  "cinnamon-biscuit": "coffee chocolate white-mint caramel vanilla hazelnut white-chocolate butterscotch cola",
  "coconut": "coffee blue-curacao chocolate pineapple strawberry banana white-chocolate almond cherry pistachio cola energy lemon vanilla watermelon white-mint kiwi peach",
  "coffee": "chocolate vanilla caramel white-chocolate coconut hazelnut almond white-mint raspberry cinnamon-biscuit toasted-marshmallow banana blueberry strawberry cherry pistachio blackberry green-mint",
  "cola": "cherry coconut toasted-marshmallow vanilla chocolate pomegranate raspberry blackberry coffee cinnamon-biscuit passion-fruit white-chocolate",
  "energy": "coconut passion-fruit strawberry blue-curacao banana pineapple vanilla peach cherry green-mint mango pomegranate raspberry watermelon blueberry green-apple almond blackberry",
  "grape": "cherry blue-curacao energy",
  "green-apple": "caramel cherry green-mint blackberry pomegranate energy pistachio raspberry almond coffee mojito sugar-cane triple-sec vanilla",
  "green-mint": "white-chocolate coffee vanilla strawberry pistachio chocolate watermelon green-apple toasted-marshmallow mango peach blueberry coconut passion-fruit cherry blackberry lemon raspberry",
  "guava": "passion-fruit watermelon strawberry sweet-and-sour vanilla almond coffee pina-colada white-chocolate coconut sugar-cane",
  "hazelnut": "coffee caramel chocolate vanilla white-chocolate cinnamon-biscuit almond coconut pistachio",
  "kiwi": "strawberry coconut pina-colada triple-sec watermelon passion-fruit mojito",
  "lemon": "sugar-cane cherry white-chocolate coconut strawberry watermelon mango sweet-and-sour pomegranate green-mint almond blueberry pineapple pistachio raspberry triple-sec bubble-gum energy",
  "lychee": "watermelon coffee coconut",
  "mango": "passion-fruit strawberry blackberry raspberry pina-colada mojito peach coffee white-chocolate lemon green-mint banana energy sugar-cane watermelon triple-sec bubble-gum",
  "mixberry": "peach coffee chocolate strawberry watermelon mojito",
  "mojito": "raspberry pomegranate coffee chocolate watermelon white-chocolate mango passion-fruit strawberry vanilla blackberry blue-curacao coconut toasted-marshmallow cherry green-apple mixberry triple-sec",
  "passion-fruit": "mango strawberry vanilla coffee guava peach energy blue-curacao pineapple chocolate white-chocolate mojito pina-colada sugar-cane green-mint blueberry caramel pomegranate",
  "peach": "pistachio raspberry strawberry blackberry vanilla coffee passion-fruit almond mango cherry coconut pomegranate green-mint sugar-cane sweet-and-sour mixberry pina-colada blue-curacao",
  "pina-colada": "strawberry mango blue-curacao banana passion-fruit toasted-marshmallow peach blueberry bubble-gum pomegranate guava kiwi watermelon coffee",
  "pineapple": "coconut caramel pomegranate chocolate passion-fruit energy banana lemon strawberry vanilla almond coffee triple-sec",
  "pistachio": "coffee chocolate peach white-chocolate coconut green-mint strawberry toasted-marshmallow watermelon pomegranate banana hazelnut lemon sugar-cane vanilla green-apple",
  "pomegranate": "blueberry mojito pineapple cherry almond chocolate peach cola white-chocolate bubble-gum pina-colada pistachio sugar-cane lemon strawberry blue-cotton-candy coconut energy",
  "raspberry": "coffee chocolate white-chocolate almond mojito peach mango vanilla caramel watermelon cola blueberry strawberry green-mint banana blackberry energy passion-fruit",
  "strawberry": "coffee chocolate white-chocolate vanilla coconut watermelon almond passion-fruit mango banana peach blueberry green-mint pina-colada kiwi toasted-marshmallow lemon pistachio",
  "sugar-cane": "lemon passion-fruit peach pomegranate blueberry green-mint mango pistachio coffee almond green-apple guava watermelon",
  "sweet-and-sour": "strawberry guava lemon peach coconut almond blue-curacao cherry",
  "toasted-marshmallow": "coffee chocolate caramel strawberry white-mint banana blackberry coconut cola green-mint pistachio vanilla pina-colada almond mojito raspberry peach",
  "triple-sec": "blue-curacao coffee strawberry white-chocolate peach lemon energy green-apple kiwi mango mojito pineapple pomegranate",
  "vanilla": "coffee cherry strawberry hazelnut white-mint passion-fruit blackberry green-mint peach caramel cinnamon-biscuit coconut white-chocolate raspberry banana blueberry blue-curacao cola",
  "watermelon": "strawberry guava coffee coconut blackberry green-mint mojito lemon lychee raspberry pistachio blue-curacao energy mango mixberry passion-fruit pina-colada vanilla",
  "white-chocolate": "coffee white-mint strawberry blueberry raspberry coconut green-mint hazelnut pistachio lemon vanilla almond mojito caramel blue-curacao cherry cinnamon-biscuit mango",
  "white-mint": "coffee white-chocolate chocolate vanilla cinnamon-biscuit coconut toasted-marshmallow raspberry caramel",
};

/** The coffee syrup and the coffee frappé mix are one flavor, and so are the two guavas. */
const SAME: Record<string, string> = { "cafe-coffee": "coffee", "pink-guava": "guava" };
const flavor = (slug: string) => SAME[slug] ?? slug;
const LINES = ["syrups", "pure-sauces", "toppings", "frappe-mix"];
/** Sauces and frappé mixes are poured over and blended with other sauces first. */
const LINES_FOR: Record<string, string[]> = { toppings: ["toppings", "pure-sauces", "syrups", "frappe-mix"] };

export type Pairing = { product: ProductCardDTO; recipe: RecipeCardDTO | null };

/** What to mix a product with: one photographed product per flavor, and a recipe that uses both when there is one. */
export function goesWellWith(p: ProductCardDTO & { recipes: RecipeCardDTO[] }, all: ProductCardDTO[], limit = 12): Pairing[] {
  const lines = LINES_FOR[p.line] ?? LINES;
  const told = new Set<string>();
  return (PAIRS[flavor(p.slug)] ?? "").split(" ").flatMap((name): Pairing[] => {
    const options = all.filter((x) => x.image && flavor(x.slug) === name).sort((a, b) => lines.indexOf(a.line) - lines.indexOf(b.line));
    if (!options.length) return [];
    const both = p.recipes.flatMap((recipe) => {
      const product = told.has(recipe.id) ? undefined : options.find((o) => recipe.products.some((x) => x.id === o.id));
      return product ? [{ product, recipe }] : [];
    });
    const pick = both[0] ?? { product: options[0], recipe: null };
    if (pick.recipe) told.add(pick.recipe.id);
    return [pick];
  }).slice(0, limit);
}

/** Recipes made with the same flavor from another line (its syrup for a sauce, its sauce for a syrup). */
export function sameFlavor(p: ProductCardDTO & { recipes: RecipeCardDTO[] }, all: ProductCardDTO[], recipes: RecipeCardDTO[]): RecipeCardDTO[] {
  const ids = new Set(all.filter((x) => flavor(x.slug) === flavor(p.slug)).map((x) => x.id));
  const own = new Set(p.recipes.map((r) => r.id));
  return recipes.filter((r) => !own.has(r.id) && r.products.some((x) => ids.has(x.id)));
}
