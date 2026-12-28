import type { ProductCardDTO, RecipeCardDTO } from "./catalog";

/**
 * Flavors that go together, strongest first. Not our own opinion: each pair is used together in published recipes, counted over Monin's
 * recipe library (about 5,800 recipes, read on 2026-12-28) and the recipes in prisma/recipe-list.ts. The more recipes, the earlier in the line.
 * For flavors with few syrup-and-syrup recipes, the juices, fruit and ice cream of their published drinks count too (kiwi with lemonade, grape with pineapple
 * juice), as do Torani's bubble gum soda and the bubblegum and Oreo milkshakes of thegunnysack.com and vegrecipesofindia.com.
 */
const PAIRS: Record<string, string> = {
  "almond": "coffee chocolate coconut strawberry raspberry cherry blueberry peach white-chocolate chocolate-cookies cinnamon banana caramel pomegranate hazelnut lemon toasted-marshmallow vanilla blue-cotton-candy",
  "banana": "coffee coconut caramel strawberry chocolate cherry vanilla almond blackberry chocolate-cookies cinnamon toasted-marshmallow blue-curacao pina-colada energy pineapple pistachio white-chocolate mango raspberry kiwi butterscotch borio bubble-gum mixberry",
  "blackberry": "coffee chocolate vanilla mango peach watermelon banana toasted-marshmallow coconut chocolate-cookies cola green-apple mojito white-chocolate green-mint blueberry raspberry strawberry cherry",
  "blue-cotton-candy": "coconut pomegranate strawberry blueberry almond coffee lemon pineapple vanilla",
  "blue-curacao": "coconut passion-fruit pina-colada vanilla white-chocolate banana energy mojito peach triple-sec strawberry watermelon grape blueberry pomegranate raspberry sweet-and-sour",
  "blueberry": "coffee white-chocolate pomegranate strawberry almond vanilla green-mint pina-colada raspberry sugar-cane blackberry chocolate coconut lemon passion-fruit energy blue-cotton-candy blue-curacao bubble-gum",
  "borio": "chocolate white-chocolate coconut toasted-marshmallow vanilla coffee strawberry white-mint banana",
  "bubble-gum": "pina-colada pomegranate strawberry lemon mango vanilla blueberry banana",
  "butterscotch": "coffee caramel chocolate cinnamon-biscuit banana vanilla cinnamon",
  "caramel": "coffee chocolate hazelnut banana vanilla cinnamon-biscuit pineapple toasted-marshmallow green-apple chocolate-cookies popcorn cinnamon white-chocolate almond raspberry coconut passion-fruit peach butterscotch energy white-mint",
  "cherry": "coffee vanilla chocolate coconut almond cola banana lemon pomegranate chocolate-cookies cinnamon green-apple peach white-chocolate green-mint energy grape strawberry passion-fruit blackberry",
  "chocolate": "coffee caramel coconut toasted-marshmallow white-mint strawberry cinnamon-biscuit hazelnut raspberry popcorn cinnamon almond pistachio cherry blackberry banana mojito pineapple green-mint passion-fruit kiwi butterscotch borio mixberry",
  "chocolate-cookies": "coffee caramel almond cherry strawberry blackberry banana watermelon",
  "cinnamon": "coffee chocolate caramel vanilla white-chocolate green-apple pomegranate cherry peach popcorn cinnamon-biscuit toasted-marshmallow banana raspberry almond pistachio butterscotch hazelnut mango lemon",
  "cinnamon-biscuit": "coffee chocolate white-mint caramel vanilla hazelnut white-chocolate butterscotch cola cinnamon",
  "coconut": "coffee blue-curacao chocolate pineapple strawberry banana white-chocolate almond cherry popcorn pistachio cola energy lemon vanilla watermelon white-mint kiwi peach borio blue-cotton-candy mixberry",
  "coffee": "chocolate vanilla caramel white-chocolate coconut hazelnut almond white-mint raspberry chocolate-cookies popcorn cinnamon cinnamon-biscuit toasted-marshmallow banana blueberry strawberry cherry pistachio blackberry green-mint butterscotch borio blue-cotton-candy mixberry",
  "cola": "cherry coconut toasted-marshmallow vanilla chocolate pomegranate raspberry blackberry coffee cinnamon-biscuit passion-fruit white-chocolate",
  "energy": "coconut passion-fruit strawberry blue-curacao banana pineapple vanilla peach cherry green-mint mango pomegranate raspberry watermelon blueberry green-apple almond blackberry grape",
  "grape": "cherry blue-curacao energy lemon pineapple vanilla sweet-and-sour",
  "green-apple": "caramel cherry green-mint blackberry pomegranate energy pistachio raspberry almond cinnamon coffee mojito sugar-cane triple-sec vanilla kiwi",
  "green-mint": "white-chocolate coffee vanilla strawberry pistachio chocolate watermelon green-apple toasted-marshmallow mango peach blueberry coconut passion-fruit cherry blackberry lemon raspberry",
  "hazelnut": "coffee caramel chocolate vanilla white-chocolate cinnamon-biscuit almond coconut pistachio cinnamon",
  "kiwi": "strawberry coconut pina-colada triple-sec watermelon passion-fruit mojito green-apple lemon pineapple sweet-and-sour banana chocolate",
  "lemon": "sugar-cane cherry white-chocolate coconut strawberry watermelon mango sweet-and-sour pomegranate cinnamon green-mint almond blueberry pineapple pistachio raspberry triple-sec bubble-gum energy kiwi grape blue-cotton-candy mixberry",
  "mango": "passion-fruit strawberry blackberry raspberry pina-colada mojito peach coffee white-chocolate cinnamon lemon green-mint banana energy sugar-cane watermelon triple-sec bubble-gum sweet-and-sour",
  "mixberry": "peach coffee chocolate strawberry watermelon mojito lemon coconut vanilla banana",
  "mojito": "raspberry pomegranate coffee chocolate watermelon white-chocolate mango passion-fruit strawberry vanilla blackberry blue-curacao coconut toasted-marshmallow cherry green-apple mixberry triple-sec kiwi",
  "passion-fruit": "mango strawberry vanilla coffee peach energy blue-curacao pineapple chocolate white-chocolate mojito pina-colada sugar-cane green-mint blueberry caramel pomegranate kiwi",
  "peach": "pistachio raspberry strawberry blackberry vanilla coffee passion-fruit almond mango cinnamon cherry coconut pomegranate green-mint sugar-cane sweet-and-sour mixberry pina-colada blue-curacao",
  "pina-colada": "strawberry mango blue-curacao banana passion-fruit toasted-marshmallow peach blueberry bubble-gum popcorn pomegranate kiwi watermelon coffee",
  "pineapple": "coconut caramel pomegranate chocolate passion-fruit energy banana lemon strawberry vanilla almond coffee triple-sec kiwi grape blue-cotton-candy",
  "pistachio": "coffee chocolate peach white-chocolate coconut green-mint strawberry toasted-marshmallow watermelon cinnamon pomegranate banana hazelnut lemon sugar-cane vanilla green-apple",
  "pomegranate": "blueberry mojito pineapple cherry almond chocolate peach cola white-chocolate cinnamon bubble-gum pina-colada pistachio sugar-cane lemon strawberry blue-cotton-candy coconut energy",
  "popcorn": "coffee caramel vanilla chocolate coconut pina-colada raspberry cinnamon",
  "raspberry": "coffee chocolate white-chocolate almond mojito peach mango vanilla caramel popcorn cinnamon watermelon cola blueberry strawberry green-mint banana blackberry energy passion-fruit",
  "strawberry": "coffee chocolate white-chocolate vanilla coconut watermelon almond passion-fruit mango chocolate-cookies banana peach blueberry green-mint pina-colada kiwi toasted-marshmallow lemon pistachio borio bubble-gum blue-cotton-candy mixberry",
  "sugar-cane": "lemon passion-fruit peach pomegranate blueberry green-mint mango pistachio coffee almond green-apple watermelon",
  "sweet-and-sour": "strawberry lemon peach coconut almond blue-curacao cherry kiwi grape mango triple-sec",
  "toasted-marshmallow": "coffee chocolate caramel strawberry white-mint banana blackberry coconut cola cinnamon green-mint pistachio vanilla pina-colada almond mojito raspberry peach borio",
  "triple-sec": "blue-curacao coffee strawberry white-chocolate peach lemon energy green-apple kiwi mango mojito pineapple pomegranate sweet-and-sour",
  "vanilla": "coffee cherry strawberry hazelnut white-mint passion-fruit blackberry green-mint peach popcorn cinnamon caramel cinnamon-biscuit coconut white-chocolate raspberry banana blueberry blue-curacao cola grape butterscotch borio bubble-gum blue-cotton-candy mixberry",
  "watermelon": "strawberry coffee coconut blackberry green-mint mojito lemon raspberry pistachio chocolate-cookies blue-curacao energy mango mixberry passion-fruit pina-colada vanilla kiwi",
  "white-chocolate": "coffee white-mint strawberry blueberry raspberry coconut green-mint hazelnut pistachio cinnamon lemon vanilla almond mojito caramel blue-curacao cherry cinnamon-biscuit mango borio",
  "white-mint": "coffee white-chocolate chocolate vanilla cinnamon-biscuit coconut toasted-marshmallow raspberry caramel borio",
};

/** The coffee syrup and the coffee frappé mix are one flavor. */
const SAME: Record<string, string> = { "cafe-coffee": "coffee" };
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
