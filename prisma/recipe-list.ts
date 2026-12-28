/**
 * More recipes, asked for by Feras on 2026-12-28, who also asked that none be invented: every recipe below follows a published one, named in `from`,
 * and keeps its measures (ounces read as 30 ml), except the syrup, which is brought down to a café dose at the end of this file (lighter()). The wording is ours. Their syrups are not ours, so a drink may still need a small adjustment
 * after tasting, and the site must never call the amounts tested by us. Where a source uses a syrup and we sell that flavor as a sauce, or the other
 * way round, the amount is the same. Where our recipe departs from its source, a comment says how.
 * Previews show them from here (src/lib/recipe-overlay.ts); the first production deployment loads them into the database once (loadRecipes in seed.ts),
 * and from then on they are edited in the admin. The main product comes first in every recipe: its photo leads the card.
 */
import { NEW_PRODUCTS } from "./price-list";
import { products, type RecipeSeed } from "./seed-data";

type Ing = RecipeSeed["ingredients"][number];
type Text = [ar: string, en: string];

const named = (line: string, slug: string) => {
  const p = [...(products[line] ?? []), ...(NEW_PRODUCTS[line] ?? [])].find((x) => x.slug === slug);
  if (!p) throw new Error(`Recipe uses an unknown product: ${line}/${slug}`);
  return p;
};
const syrup = (slug: string, ml: number): Ing => {
  const p = named("syrups", slug);
  return { line: "syrups", product: slug, ar: `${ml} مل سيرب ${p.ar} أدوريو`, en: `${ml} ml Adurio ${p.en} syrup` };
};
const pure = (slug: string, ml: number): Ing => {
  const p = named("pure-sauces", slug);
  return { line: "pure-sauces", product: slug, ar: `${ml} مل صوص ${p.ar} بيور أدوريو`, en: `${ml} ml Adurio ${p.en} pure sauce` };
};
const topping = (slug: string, ml: number): Ing => {
  const p = named("toppings", slug);
  return { line: "toppings", product: slug, ar: `${ml} مل صوص توبينج ${p.ar} أدوريو`, en: `${ml} ml Adurio ${p.en} topping` };
};
const drizzle = (slug: string): Ing => {
  const p = named("toppings", slug);
  return { line: "toppings", product: slug, ar: `صوص توبينج ${p.ar} أدوريو للتزيين (اختياري)`, en: `Adurio ${p.en} topping, to decorate (optional)` };
};
const frappe = (slug: string): Ing => {
  const p = named("frappe-mix", slug);
  return { line: "frappe-mix", product: slug, ar: `50 جم فرابيه ميكس ${p.ar} أدوريو`, en: `50 g Adurio ${p.en} frappé mix` };
};

const x = (ar: string, en: string): Ing => ({ ar, en });
const ml = (n: number, ar: string, en: string) => x(`${n} مل ${ar}`, `${n} ml ${en}`);
const shots = (n: number) => (n === 1 ? x("شوت إسبريسو", "1 espresso shot") : x(`${n} شوت إسبريسو`, `${n} espresso shots`));
const milk = (n: number) => ml(n, "لبن بارد", "cold milk");
const steamed = (n: number) => ml(n, "لبن سخن برغوة", "steamed milk");
const cream = (n: number) => ml(n, "كريمة خفيفة", "light cream");
const soda = (n: number) => ml(n, "صودا أو مياه فوارة", "soda or sparkling water");
const lemonSoda = (n: number) => ml(n, "مشروب غازي بالليمون", "lemon-lime soda");
const lemonade = (n: number) => ml(n, "ليمونادة", "lemonade");
const tea = (n: number) => ml(n, "شاي بارد", "cold brewed tea");
const greenTea = (n: number) => ml(n, "شاي أخضر بارد", "cold green tea");
const lemon = (n: number) => ml(n, "عصير ليمون", "lemon juice");
const pineJuice = (n: number) => ml(n, "عصير أناناس", "pineapple juice");
const cranberry = (n: number) => ml(n, "عصير كرانبيري", "cranberry juice");
const apple = (n: number) => ml(n, "عصير تفاح", "apple juice");
const tonic = (n: number) => ml(n, "مياه تونيك", "tonic water");
const yogurt = (n: number) => ml(n, "زبادي", "yogurt");
const mint = (n: number) => x(`${n} ورقات نعناع`, `${n} mint leaves`);
const scoops = (n: number) => (n === 1 ? x("بولة آيس كريم فانيليا", "1 scoop vanilla ice cream") : x(`${n} بولات آيس كريم فانيليا`, `${n} scoops vanilla ice cream`));
const ICE = x("ثلج", "Ice");
const ICE_CUP = x("كوباية ثلج", "1 cup of ice");
const HALF_BANANA = x("نص موزة", "Half a banana");

/** Where each recipe's measures come from, by recipe slug. */
export const RECIPE_SOURCES: Record<string, string> = {};
const MONIN = "https://monin.us/products/";
const MONIN_UK = "https://www.syrupsandstuff.co.uk/acatalog/Monin_";
const MONIN_AZ = "https://a1coffee.net/pages/monin-syrup-recipes";
const SIMPLY = "https://www.smartuk.net/wp-content/uploads/products/documents/HT811_simplyrecipe.pdf";
const SIMPLY_WINTER = "https://www.smartuk.net/wp-content/uploads/products/documents/HT802_simplyrecipeautumnwinter.pdf";
const POPCORN = "https://www.syrupsandstuff.co.uk/acatalog/Monin-Popcorn-Recipes.html";
const uk = (page: string) => `${MONIN_UK}${page}_Recipes.html`;

const recipe = (from: string, slug: string, title: Text, summary: Text, ingredients: Ing[], steps: Text[], minutes: number, kind: RecipeSeed["kind"] = "DRINK"): RecipeSeed => {
  RECIPE_SOURCES[slug] = from.startsWith("http") ? from : MONIN + from;
  return {
    slug, kind, titleAr: title[0], titleEn: title[1], summaryAr: summary[0], summaryEn: summary[1], prepMinutes: minutes, servings: 1, ingredients,
    stepsAr: steps.map((s) => s[0]).join("\n"), stepsEn: steps.map((s) => s[1]).join("\n"),
  };
};

/** `rest` is what goes in beside our products, in the order it is poured: the last one fills the glass. */
type Make = (from: string, slug: string, title: Text, summary: Text, ours: Ing[], rest: Ing[], finish?: Text) => RecipeSeed;

/** An ingredient's name without its amount, for the steps. */
const bare = (i: Ing): Text => [i.ar.replace(/^[\d.]+ (مل|جم) /, "").replace(" أدوريو", ""), i.en.replace(/^[\d.]+ (ml|g) /, "").replace("Adurio ", "")];
const names = (list: Ing[]): Text => [list.map((i) => bare(i)[0]).join(" و"), list.map((i) => bare(i)[1]).join(" and ")];

/** Built in a glass full of ice: sodas, lemonades, iced teas, mojitos. */
const cold: Make = (from, slug, title, summary, ours, rest, finish = ["قلّب بهدوء من تحت لفوق وقدّمه فورًا.", "Stir gently from the bottom up and serve right away."]) => {
  const leaves = rest.filter((i) => i.en.includes("mint leaves")), poured = rest.filter((i) => !leaves.includes(i));
  const last = names(poured.slice(-1)), before = [...ours, ...poured.slice(0, -1)], first = names(before);
  return recipe(from, slug, title, summary, [...ours, ...rest, ICE], [
    ...(leaves.length ? [["اهرس ورق النعناع بخفة في الكوباية.", "Lightly press the mint leaves in the glass."] as Text] : []),
    [`حط ${first[0]} في الكوباية وقلّب.`, `Add the ${first[1]} to the glass and stir.`],
    [`املأ الكوباية ثلج وكمّل بـ${last[0]}.`, `Fill the glass with ice and top up with ${last[1]}.`],
    finish,
  ], leaves.length ? 5 : 3);
};

const hotCoffee: Make = (from, slug, title, summary, ours, rest, finish = ["سيب طبقة رغوة على الوش وقدّمه سخن.", "Leave a layer of foam on top and serve hot."]) =>
  recipe(from, slug, title, summary, [...ours, ...rest], [
    [`حط ${names(ours)[0]} في الكوباية.`, `Add the ${names(ours)[1]} to the cup.`],
    ["اعمل الإسبريسو فوقه وقلّب.", "Pull the espresso over it and stir."],
    ["سخّن اللبن وارغيه، وصبه بهدوء.", "Steam the milk and pour it in slowly."],
    finish,
  ], 5);

const icedCoffee: Make = (from, slug, title, summary, ours, rest, finish = ["قلّب كويس قبل الشرب.", "Stir well before drinking."]) =>
  recipe(from, slug, title, summary, [...ours, ...rest, ICE], [
    [`حط ${names(ours)[0]} في الكوباية.`, `Add the ${names(ours)[1]} to the glass.`],
    ["املأ الكوباية ثلج وصب اللبن البارد.", "Fill the glass with ice and pour in the cold milk."],
    ["صب الإسبريسو بهدوء على الوش عشان الطبقات تبان.", "Pour the espresso slowly on top so the layers show."],
    finish,
  ], 4);

const hotMilk: Make = (from, slug, title, summary, ours, rest, finish = ["زيّن بكريمة مخفوقة لو حابب.", "Top with whipped cream if you like."]) =>
  recipe(from, slug, title, summary, [...ours, ...rest], [
    [`حط ${names(ours)[0]} في الكوباية.`, `Add the ${names(ours)[1]} to the cup.`],
    ["سخّن اللبن من غير ما يغلي، وصبه وانت بتقلّب لحد ما الطعم يدوب.", "Heat the milk without boiling it, and pour it in while stirring until the flavor melts in."],
    finish,
  ], 6);

/** Milkshakes: ice cream does the cooling, no ice. */
const milkshake: Make = (from, slug, title, summary, ours, rest, finish = ["صب في كوباية ساقعة وقدّم فورًا.", "Pour into a chilled glass and serve right away."]) =>
  recipe(from, slug, title, summary, [...ours, ...rest], [
    [`حط ${names(ours)[0]} في الخلاط مع باقي المكونات.`, `Add the ${names(ours)[1]} to the blender with the rest.`],
    ["اخلط لحد ما القوام يبقى تقيل وناعم.", "Blend until thick and smooth."],
    finish,
  ], 5);

const blended: Make = (from, slug, title, summary, ours, rest, finish = ["صب في الكوباية وقدّم فورًا.", "Pour into the glass and serve right away."]) =>
  recipe(from, slug, title, summary, [...ours, ...rest, ICE_CUP], [
    ["حط كل المكونات في الخلاط والثلج في الآخر.", "Add everything to the blender, ice last."],
    ["اخلط لحد ما القوام يبقى ناعم من غير قطع ثلج.", "Blend until smooth with no pieces of ice."],
    finish,
  ], 5);

const shaken: Make = (from, slug, title, summary, ours, rest, finish = ["صفّي في كوباية فيها ثلج جديد وقدّم.", "Strain into a glass of fresh ice and serve."]) =>
  recipe(from, slug, title, summary, [...ours, ...rest, ICE], [
    ["حط كل المكونات في شيكر مع الثلج.", "Add everything to a shaker with the ice."],
    ["رج كويس 10 ثواني.", "Shake well for 10 seconds."],
    finish,
  ], 4);

/** 50 g of mix, 140 ml of milk, 15 ml of syrup and a cup of ice: the measures of the frappé recipes named in `from`. */
const frappeDrink = (from: string, slug: string, title: Text, summary: Text, ours: Ing[], finish: Text = ["صب في الكوباية وزيّن بكريمة مخفوقة لو حابب.", "Pour into the glass and top with whipped cream if you like."], extra: Ing[] = [], milkMl = 140) =>
  recipe(from, slug, title, summary, [...ours.filter((i) => !i.en.includes("(optional)")), ...extra, milk(milkMl), ICE_CUP, ...ours.filter((i) => i.en.includes("(optional)"))], [
    ["حط اللبن في الخلاط الأول، وبعده الفرابيه ميكس والسيرب والثلج.", "Pour the milk into the blender first, then the frappé mix, the syrup and the ice."],
    ["اخلط حوالي 30 ثانية لحد ما القوام يبقى كريمي وناعم.", "Blend for about 30 seconds until creamy and smooth."],
    finish,
  ], 5);

const parfait = (slug: string, title: Text, summary: Text, ours: Ing) =>
  recipe("flavored-yogurt-parfait", slug, title, summary, [ours, x("كوباية زبادي", "1 cup of yogurt"), x("فاكهة أو مكسرات أو جرانولا على ذوقك", "Fruit, nuts or granola, to taste")], [
    ["قلّب الصوص مع الزبادي.", "Stir the sauce into the yogurt."],
    ["حط طبقة زبادي في الكوباية وبعدها طبقة من الفاكهة أو الجرانولا، وكرر.", "Layer the yogurt in a glass with the fruit or granola, and repeat."],
    ["قدّمه ساقع.", "Serve cold."],
  ], 5, "DESSERT");

const affogato = (from: string, slug: string, title: Text, summary: Text, ours: Ing) =>
  recipe(from, slug, title, summary, [ours, scoops(1), shots(2)], [
    [`حط ${bare(ours)[0]} في الكوباية وفوقه الآيس كريم.`, `Add the ${bare(ours)[1]} to the glass and the ice cream on top.`],
    ["صب الإسبريسو السخن فوقه.", "Pour the hot espresso over it."],
    ["قدّمه فورًا قبل ما يدوب.", "Serve right away, before it melts."],
  ], 4, "DESSERT");

/** Cola made from our syrup and soda, 30 ml to 210 ml, as in the cherry cola on the Monin cola syrup page. */
const COLA_PAGE = "https://www.webstaurantstore.com/monin-750-ml-premium-sugarcane-cola-flavoring-syrup/544SYPAR111A.html";

const AS_PUBLISHED: RecipeSeed[] = [
  // Hot coffee
  hotCoffee("french-vanilla-oat-latte", "vanilla-latte", ["لاتيه فانيليا", "Vanilla latte"], ["اللاتيه الكلاسيك بلمسة فانيليا ناعمة.", "The classic latte with a soft touch of vanilla."], [syrup("vanilla", 30)], [shots(2), steamed(180)]),
  hotCoffee("vanilla-cappuccino", "vanilla-cappuccino", ["كابتشينو فانيليا", "Vanilla cappuccino"], ["كابتشينو خفيف الحلاوة برغوة عالية.", "A lightly sweet cappuccino with tall foam."], [syrup("vanilla", 15)], [shots(1), steamed(120)]),
  hotCoffee("low-sugar-hazelnut-latte", "hazelnut-latte", ["لاتيه بندق", "Hazelnut latte"], ["طعم البندق مع القهوة واللبن السخن.", "Hazelnut with coffee and hot milk."], [syrup("hazelnut", 30)], [shots(2), steamed(180)]),
  hotCoffee("amaretto-supreme-latte", "almond-latte", ["لاتيه لوز", "Almond latte"], ["لاتيه دافي بطعم اللوز.", "A warm latte with an almond taste."], [syrup("almond", 30)], [shots(2), steamed(180)]),
  hotCoffee("loaded-sweet-potato-pie-latte", "toasted-marshmallow-latte", ["لاتيه مارشميلو محمص", "Toasted marshmallow latte"], ["طعم المارشميلو المحمص على لاتيه سخن.", "Toasted marshmallow over a hot latte."], [syrup("toasted-marshmallow", 30)], [shots(2), steamed(180)]),
  hotCoffee("ultimate-caramel-latte", "ultimate-caramel-latte", ["لاتيه كراميل دوبل", "Double caramel latte"], ["كراميل مرتين: سيرب في القهوة وصوص يديها قوام.", "Caramel twice: syrup in the coffee and sauce for body."], [syrup("caramel", 22.5), topping("caramel", 15)], [shots(2), steamed(180)]),
  hotCoffee("creme-brulee-delight", "creme-brulee-delight", ["لاتيه كريم كراميل", "Crème caramel latte"], ["لاتيه بطعم الكراميل المحروق الهادي.", "A latte with a mellow burnt-caramel taste."], [syrup("caramel", 30)], [shots(2), steamed(180)]),
  hotCoffee("perfect-mocha", "perfect-mocha", ["موكا شوكولاتة", "Chocolate mocha"], ["قهوة وشوكولاتة في كوباية واحدة.", "Coffee and chocolate in one cup."], [topping("chocolate", 15), syrup("chocolate", 15)], [shots(2), steamed(180)]),
  hotCoffee("white-mocha", "white-mocha", ["موكا شوكولاتة بيضاء", "White chocolate mocha"], ["شوكولاتة بيضاء ناعمة مع إسبريسو قوي.", "Smooth white chocolate with strong espresso."], [topping("white-chocolate", 30)], [shots(2), steamed(180)]),
  hotCoffee("cookie-butter-latte", "cinnamon-biscuit-latte", ["لاتيه بسكويت بالقرفة", "Cinnamon biscuit latte"], ["لاتيه كريمي بطعم البسكويت والقرفة.", "A creamy latte with a biscuit and cinnamon taste."], [topping("cinnamon-biscuit", 30)], [shots(2), steamed(180)]),
  hotCoffee("cookie-butter-mocha", "cinnamon-biscuit-mocha", ["موكا بسكويت بالقرفة", "Cinnamon biscuit mocha"], ["بسكويت بالقرفة مغموس في شوكولاتة، بس في كوباية.", "A cinnamon biscuit dipped in chocolate, in a cup."], [topping("cinnamon-biscuit", 30), topping("chocolate", 30)], [shots(2), steamed(180)], ["زيّن بكريمة مخفوقة وقدّمه سخن.", "Top with whipped cream and serve hot."]),
  hotCoffee("nutella-mocha", "hazelnut-mocha", ["موكا بندق", "Hazelnut mocha"], ["الشوكولاتة بالبندق اللي الكل عارفها، مع إسبريسو.", "The chocolate and hazelnut everyone knows, with espresso."], [topping("chocolate", 22.5), syrup("hazelnut", 15)], [shots(2), steamed(180)]),
  hotCoffee("raspberry-mocha", "raspberry-mocha", ["موكا توت أحمر", "Raspberry mocha"], ["شوكولاتة غنية بلمسة توت حامضة.", "Rich chocolate with a tangy raspberry touch."], [topping("chocolate", 30), syrup("raspberry", 22.5)], [shots(2), steamed(180)]),
  hotCoffee("strawberry-dipped-mocha", "strawberry-mocha", ["موكا فراولة", "Strawberry mocha"], ["زي الفراولة المغموسة في الشوكولاتة.", "Like strawberries dipped in chocolate."], [topping("chocolate", 30), syrup("strawberry", 15)], [shots(2), steamed(180)]),
  hotCoffee("coconut-offering", "coconut-mocha", ["موكا جوز هند", "Coconut mocha"], ["جوز هند وشوكولاتة، طعم الشوكولاتة المحشية.", "Coconut and chocolate, like a filled chocolate bar."], [syrup("coconut", 15), syrup("chocolate", 15)], [shots(2), steamed(180)]),
  hotCoffee("banana-mocha", "banana-mocha", ["موكا موز", "Banana mocha"], ["موز وشوكولاتة وقهوة بطعم الحلويات.", "Banana, chocolate and coffee: a dessert in a cup."], [topping("chocolate", 15), pure("banana", 15)], [shots(2), steamed(180)]),
  hotCoffee("toasted-marshmallow-mocha", "toasted-marshmallow-mocha", ["موكا مارشميلو", "Toasted marshmallow mocha"], ["مارشميلو محمص وشوكولاتة، طعم سهرات الشتا.", "Toasted marshmallow and chocolate for winter nights."], [syrup("toasted-marshmallow", 15), topping("chocolate", 15)], [shots(2), steamed(180)]),
  hotCoffee("peppermint-mocha", "peppermint-mocha", ["موكا نعناع أبيض", "White mint mocha"], ["شوكولاتة سخنة بنهاية نعناع منعشة.", "Warm chocolate with a fresh mint finish."], [topping("chocolate", 30), syrup("white-mint", 15)], [shots(2), steamed(180)]),
  hotCoffee("peppermint-white-mocha", "peppermint-white-mocha", ["موكا بيضاء بالنعناع", "White chocolate mint mocha"], ["شوكولاتة بيضاء ونعناع أبيض وقهوة.", "White chocolate, white mint and coffee."], [syrup("white-mint", 15), topping("white-chocolate", 30)], [shots(2), steamed(180)]),
  hotCoffee("peppermint-creme-latte", "vanilla-mint-latte", ["لاتيه فانيليا ونعناع", "Vanilla mint latte"], ["فانيليا ناعمة ونعناع أبيض بارد.", "Soft vanilla and cool white mint."], [syrup("white-mint", 15), syrup("vanilla", 15)], [shots(2), steamed(180)]),
  hotCoffee("peppermint-cookie-latte", "mint-biscuit-latte", ["لاتيه نعناع وبسكويت بالقرفة", "Mint biscuit latte"], ["نعناع أبيض مع البسكويت بالقرفة.", "White mint with cinnamon biscuit."], [topping("cinnamon-biscuit", 15), syrup("white-mint", 15)], [shots(2), steamed(180)]),
  hotCoffee("passion-fruit-mocha", "passion-fruit-mocha", ["موكا باشن فروت", "Passion fruit mocha"], ["شوكولاتة غامقة مع حموضة الباشن فروت.", "Dark chocolate with tangy passion fruit."], [pure("passion-fruit", 15), topping("chocolate", 30)], [shots(2), steamed(180)]),
  hotCoffee("the-unbreakable-vow-mocha", "cherry-mocha", ["موكا كريز", "Cherry mocha"], ["كريز وشوكولاتة على طريقة تورتة البلاك فورست.", "Cherry and chocolate, black forest style."], [syrup("chocolate", 22.5), syrup("cherry", 15)], [shots(2), steamed(180)]),
  hotCoffee("cherry-on-top", "cherry-white-mocha", ["موكا بيضاء بالكريز", "Cherry white mocha"], ["كريز مع شوكولاتة بيضاء كريمي.", "Cherry with creamy white chocolate."], [syrup("cherry", 15), topping("white-chocolate", 15)], [shots(2), steamed(180)]),
  hotCoffee("blueberry-white-mocha", "blueberry-white-mocha", ["موكا بيضاء بالتوت الأزرق", "Blueberry white mocha"], ["توت أزرق وشوكولاتة بيضاء وقهوة.", "Blueberry, white chocolate and coffee."], [syrup("blueberry", 22.5), topping("white-chocolate", 30)], [shots(2), steamed(300)]),
  hotCoffee("viennese-blueberry-mocha", "viennese-blueberry-mocha", ["موكا فيينا بالتوت الأزرق", "Viennese blueberry mocha"], ["توت أزرق بيور مع شوكولاتة بيضاء ولبن سخن.", "Blueberry pure sauce with white chocolate and hot milk."], [pure("blueberry", 15), topping("white-chocolate", 15)], [shots(1), steamed(180)]),
  hotCoffee("valentine-white-mocha", "strawberry-white-mocha", ["موكا بيضاء بالفراولة", "Strawberry white mocha"], ["فراولة وشوكولاتة بيضاء على إسبريسو.", "Strawberry and white chocolate over espresso."], [syrup("strawberry", 15), topping("white-chocolate", 15)], [shots(1), steamed(180)]),
  hotCoffee("you-are-perfect-raspberry-latte", "raspberry-white-mocha", ["موكا بيضاء بالتوت الأحمر", "Raspberry white mocha"], ["توت أحمر حامض مع شوكولاتة بيضاء حلوة.", "Tangy raspberry with sweet white chocolate."], [syrup("raspberry", 30), topping("white-chocolate", 22.5)], [shots(2), steamed(180)]),
  hotCoffee("macaroon-white-mocha", "coconut-white-mocha", ["موكا بيضاء بجوز الهند", "Coconut white mocha"], ["جوز هند وشوكولاتة بيضاء، ناعمة وكريمي.", "Coconut and white chocolate, soft and creamy."], [topping("white-chocolate", 30), syrup("coconut", 15)], [shots(2), steamed(360)]),
  hotCoffee("white-chocolate-mango-latte", "white-chocolate-mango-latte", ["لاتيه مانجو وشوكولاتة بيضاء", "Mango white chocolate latte"], ["مانجو في القهوة؟ جرّبها مع الشوكولاتة البيضاء.", "Mango in coffee? Try it with white chocolate."], [syrup("mango", 15), topping("white-chocolate", 15)], [shots(2), steamed(180)]),
  hotCoffee("french-raspberry-latte", "raspberry-latte", ["لاتيه توت أحمر", "Raspberry latte"], ["لاتيه بسيط بلمسة توت أحمر.", "A simple latte with a touch of raspberry."], [syrup("raspberry", 22.5)], [shots(1), steamed(180)]),
  hotCoffee("raspberry-caramel-latte", "raspberry-caramel-latte", ["لاتيه توت أحمر وكراميل", "Raspberry caramel latte"], ["حلاوة الكراميل مع حموضة التوت.", "Sweet caramel with tangy raspberry."], [syrup("raspberry", 15), syrup("caramel", 15)], [shots(2), steamed(210)]),
  hotCoffee("strawberry-stripes-latte", "strawberry-almond-latte", ["لاتيه فراولة ولوز", "Strawberry almond latte"], ["فراولة ولوز على لاتيه سخن.", "Strawberry and almond in a hot latte."], [syrup("strawberry", 15), syrup("almond", 15)], [shots(2), steamed(180)]),
  hotCoffee("raspberetto-latte", "raspberry-almond-latte", ["لاتيه توت أحمر ولوز", "Raspberry almond latte"], ["طعم تارت التوت باللوز في كوباية.", "The taste of a raspberry almond tart in a cup."], [syrup("raspberry", 15), syrup("almond", 15)], [shots(2), steamed(180)]),
  hotCoffee("island-hopper-latte", "banana-almond-latte", ["لاتيه موز ولوز", "Banana almond latte"], ["موز ولوز بطعم المخبوزات.", "Banana and almond with a bakery taste."], [syrup("banana", 15), syrup("almond", 15)], [shots(2), steamed(180)]),
  hotCoffee("salty-almond-caramel-latte", "almond-caramel-latte", ["لاتيه لوز وكراميل", "Almond caramel latte"], ["لوز محمص مع كراميل تقيل.", "Almond with thick caramel."], [syrup("almond", 22.5), topping("caramel", 15)], [shots(2), steamed(180)]),
  hotCoffee("mocha-almond-latte", "mocha-almond-latte", ["موكا لوز", "Almond mocha"], ["شوكولاتة ولوز مع إسبريسو.", "Chocolate and almond with espresso."], [syrup("chocolate", 22.5), syrup("almond", 15)], [shots(2), steamed(180)]),
  hotCoffee("toasted-toffee-latte", "marshmallow-caramel-latte", ["لاتيه مارشميلو وكراميل", "Marshmallow caramel latte"], ["مارشميلو محمص وكراميل، حلو ودافي.", "Toasted marshmallow and caramel, sweet and warm."], [syrup("toasted-marshmallow", 15), topping("caramel", 15)], [shots(2), steamed(180)]),
  hotCoffee("melting-snowman-latte", "marshmallow-vanilla-latte", ["لاتيه مارشميلو وفانيليا", "Marshmallow vanilla latte"], ["فانيليا ومارشميلو بطعم هادي.", "A gentle mix of vanilla and marshmallow."], [syrup("toasted-marshmallow", 15), syrup("vanilla", 15)], [shots(2), steamed(180)]),
  hotCoffee("autumn-harvest-latte", "hazelnut-caramel-latte", ["لاتيه بندق وكراميل", "Hazelnut caramel latte"], ["خليط خفيف الحلاوة من البندق والكراميل.", "A lightly sweet mix of hazelnut and caramel."], [syrup("hazelnut", 7.5), syrup("caramel", 7.5)], [shots(1), steamed(180)]),
  hotCoffee("organic-vanilla-hazelnut-latte", "vanilla-hazelnut-latte", ["لاتيه فانيليا وبندق", "Vanilla hazelnut latte"], ["الخلطة اللي بتتطلب في كل كافيه.", "The mix every café gets asked for."], [syrup("vanilla", 15), syrup("hazelnut", 15)], [shots(1), steamed(180)]),
  hotCoffee(MONIN_AZ, "white-chocolate-hazelnut-latte", ["لاتيه بندق وشوكولاتة بيضاء", "White chocolate hazelnut latte"], ["بندق وشوكولاتة بيضاء بقوام كريمي.", "Hazelnut and white chocolate with a creamy body."], [topping("white-chocolate", 15), syrup("hazelnut", 15)], [shots(1), steamed(150)]),
  hotCoffee(uk("White_Chocolate"), "triple-sec-white-mocha", ["موكا بيضاء بالتريبل سك", "Triple sec white mocha"], ["شوكولاتة بيضاء مع لمسة حمضيات من التريبل سك.", "White chocolate with a citrus note from triple sec."], [syrup("triple-sec", 20), topping("white-chocolate", 15)], [shots(2), steamed(150)]),
  hotCoffee(uk("Chocolate"), "blackberry-mocha", ["موكا توت أسود", "Blackberry mocha"], ["شوكولاتة وتوت أسود وإسبريسو.", "Chocolate, blackberry and espresso."], [syrup("chocolate", 20), syrup("blackberry", 10)], [shots(1), steamed(150)]),

  // Iced coffee
  icedCoffee(MONIN_AZ, "iced-caramel-latte", ["آيس لاتيه كراميل", "Iced caramel latte"], ["لاتيه ساقع بطبقات وطعم كراميل واضح.", "A layered iced latte with a clear caramel taste."], [syrup("caramel", 30), drizzle("caramel")], [shots(1), milk(120)]),
  icedCoffee("iced-lite-white-mocha", "iced-white-chocolate-mocha", ["آيس موكا شوكولاتة بيضاء", "Iced white chocolate mocha"], ["شوكولاتة بيضاء وقهوة ولبن ساقع.", "White chocolate, coffee and cold milk."], [topping("white-chocolate", 30)], [shots(2), milk(120)]),
  icedCoffee("sugar-free-coconut-iced-latte", "iced-coconut-latte", ["آيس لاتيه جوز الهند", "Iced coconut latte"], ["لاتيه ساقع بلمسة استوائية.", "An iced latte with a tropical touch."], [syrup("coconut", 22.5)], [shots(2), milk(150)]),
  icedCoffee("coconut-cream-pie-iced-latte", "coconut-cream-pie-iced-latte", ["آيس لاتيه جوز هند وفانيليا", "Iced coconut vanilla latte"], ["طعم فطيرة جوز الهند الكريمي.", "The taste of a coconut cream pie."], [syrup("coconut", 22.5), syrup("vanilla", 15)], [shots(2), milk(180)]),
  icedCoffee("coconut-banana-iced-latte", "coconut-banana-iced-latte", ["آيس لاتيه موز وجوز هند", "Iced banana coconut latte"], ["موز وجوز هند على قهوة ساقعة.", "Banana and coconut over cold coffee."], [syrup("banana", 15), syrup("coconut", 15)], [shots(2), milk(150)]),
  icedCoffee("banana-oat-iced-latte", "banana-oat-iced-latte", ["آيس لاتيه موز بلبن الشوفان", "Banana oat iced latte"], ["موز ورشة قرفة ولبن شوفان.", "Banana, a pinch of cinnamon and oat milk."], [syrup("banana", 30)], [shots(2), x("رشة قرفة", "A pinch of cinnamon"), ml(150, "لبن شوفان", "oat milk")]),
  icedCoffee("salted-banana-toffee", "iced-banana-caramel-latte", ["آيس لاتيه موز وكراميل", "Iced banana caramel latte"], ["موز بالكراميل زي حلويات المطاعم.", "Banana with caramel, like a restaurant dessert."], [syrup("banana", 22.5), topping("caramel", 15)], [shots(2), milk(120)]),
  icedCoffee("blueberry-iced-latte", "blueberry-iced-latte", ["آيس لاتيه توت أزرق", "Iced blueberry latte"], ["توت أزرق مع قهوة ولبن ساقع.", "Blueberry with coffee and cold milk."], [syrup("blueberry", 30)], [shots(2), milk(150)]),
  icedCoffee("berries-n-cream-iced-latte", "iced-blueberry-vanilla-latte", ["آيس لاتيه توت أزرق وفانيليا", "Iced blueberry vanilla latte"], ["توت وكريمة في لاتيه ساقع.", "Berries and cream in an iced latte."], [syrup("blueberry", 15), syrup("vanilla", 15)], [shots(2), milk(150)]),
  icedCoffee("cookie-butter-iced-latte", "iced-cinnamon-biscuit-latte", ["آيس لاتيه بسكويت بالقرفة", "Iced cinnamon biscuit latte"], ["طعم البسكويت بالقرفة على الثلج.", "Cinnamon biscuit over ice."], [topping("cinnamon-biscuit", 37.5)], [shots(2), milk(150)]),
  icedCoffee("cookie-butter-iced-mocha", "iced-cinnamon-biscuit-mocha", ["آيس موكا بسكويت بالقرفة", "Iced cinnamon biscuit mocha"], ["بسكويت وشوكولاتة وقهوة ساقعة.", "Biscuit, chocolate and cold coffee."], [topping("cinnamon-biscuit", 22.5), topping("chocolate", 15)], [shots(2), milk(150)]),
  icedCoffee("black-forest-iced-latte", "iced-black-forest-latte", ["آيس لاتيه بلاك فورست", "Iced black forest latte"], ["كريز وشوكولاتة زي التورتة المشهورة.", "Cherry and chocolate, like the famous cake."], [pure("cherry", 15), topping("chocolate", 15)], [shots(2), milk(150)]),
  icedCoffee("cherry-vanilla-iced-coffee", "iced-cherry-vanilla-latte", ["آيس لاتيه كريز وفانيليا", "Iced cherry vanilla latte"], ["كريز وفانيليا على لبن ساقع.", "Cherry and vanilla over cold milk."], [syrup("cherry", 15), syrup("vanilla", 15)], [shots(2), milk(150)]),
  icedCoffee("dubai-iced-latte", "dubai-iced-latte", ["آيس لاتيه دبي", "Dubai iced latte"], ["شوكولاتة وفستق على طريقة شوكولاتة دبي.", "Chocolate and pistachio, in the style of Dubai chocolate."], [topping("chocolate", 15), syrup("pistachio", 15)], [shots(2), milk(150)]),
  icedCoffee("iced-chocolate-chip-caramel-macchiato", "iced-chocolate-caramel-macchiato", ["آيس ماكياتو شوكولاتة وكراميل", "Iced chocolate caramel macchiato"], ["طبقات كراميل وشوكولاتة ولبن وقهوة.", "Layers of caramel, chocolate, milk and coffee."], [syrup("caramel", 15), syrup("chocolate", 15)], [milk(120), shots(2)]),
  icedCoffee("caramel-nut-iced-coffee", "iced-hazelnut-caramel-latte", ["آيس لاتيه بندق وكراميل", "Iced hazelnut caramel latte"], ["بندق واضح وكراميل تقيل على الثلج.", "Bold hazelnut and thick caramel over ice."], [syrup("hazelnut", 30), topping("caramel", 15)], [shots(2), milk(90)]),
  icedCoffee("hazelnut-cream-mocha", "iced-hazelnut-mocha", ["آيس موكا بندق", "Iced hazelnut mocha"], ["شوكولاتة وبندق ولبن ساقع.", "Chocolate, hazelnut and cold milk."], [topping("chocolate", 15), syrup("hazelnut", 15)], [shots(1), milk(150)]),
  icedCoffee("tuxedo-iced-latte", "iced-vanilla-mint-latte", ["آيس لاتيه فانيليا ونعناع", "Iced vanilla mint latte"], ["قهوة ساقعة بنعناع أبيض وفانيليا.", "Cold coffee with white mint and vanilla."], [syrup("white-mint", 15), syrup("vanilla", 15)], [shots(2), milk(150)]),
  icedCoffee("iced-white-chocolate-mint", "iced-white-chocolate-mint-latte", ["آيس لاتيه شوكولاتة بيضاء ونعناع", "Iced white chocolate mint latte"], ["نعناع أبيض ساقع مع شوكولاتة بيضاء.", "Cool white mint with white chocolate."], [topping("white-chocolate", 22.5), syrup("white-mint", 15)], [shots(2), milk(120)]),
  icedCoffee("three-french-hens", "iced-raspberry-almond-latte", ["آيس لاتيه توت أحمر ولوز", "Iced raspberry almond latte"], ["توت ولوز على قهوة ساقعة.", "Raspberry and almond over cold coffee."], [syrup("almond", 15), syrup("raspberry", 15)], [shots(2), milk(150)]),
  icedCoffee("cocoretto-iced-coffee", "iced-coconut-almond-latte", ["آيس لاتيه جوز هند ولوز", "Iced coconut almond latte"], ["جوز هند ولوز، طعم استوائي هادي.", "Coconut and almond, a gentle tropical taste."], [syrup("coconut", 15), syrup("almond", 15)], [shots(2), milk(150)]),
  cold("cherry-coffee-soda", "cherry-coffee-soda", ["صودا قهوة وكريز", "Cherry coffee soda"], ["إسبريسو وصودا وكريز، فكرة جديدة لمنيو الصيف.", "Espresso, soda and cherry: a fresh idea for a summer menu."], [syrup("cherry", 30)], [soda(120), shots(2)], ["صب الإسبريسو بهدوء على الوش وقدّمه فورًا.", "Let the espresso float on top and serve right away."]),
  cold("watermelon-espressoda", "watermelon-espresso-soda", ["صودا إسبريسو وبطيخ", "Watermelon espresso soda"], ["بطيخ وصودا وإسبريسو في كوباية بطبقتين.", "Watermelon, soda and espresso in a two-layer glass."], [syrup("watermelon", 30)], [soda(120), shots(2)], ["صب الإسبريسو بهدوء على الوش وقدّمه فورًا.", "Let the espresso float on top and serve right away."]),
  cold("pineapple-cold-brew-lemonade", "pineapple-cold-brew-lemonade", ["ليمونادة كولد برو وأناناس", "Pineapple cold brew lemonade"], ["قهوة ساقعة وليمونادة وأناناس.", "Cold coffee, lemonade and pineapple."], [syrup("pineapple", 30)], [ml(90, "كولد برو", "cold brew coffee"), lemonade(90)]),
  cold("granny-smith-cold-brew-lemonade", "green-apple-cold-brew-lemonade", ["ليمونادة كولد برو وتفاح أخضر", "Green apple cold brew lemonade"], ["تفاح أخضر وليمونادة وطبقة قهوة ساقعة.", "Green apple, lemonade and a layer of cold coffee."], [pure("green-apple", 22.5)], [lemonade(120), ml(90, "كولد برو", "cold brew coffee")]),
  cold("blueberry-cold-brew-latte", "blueberry-cold-brew-latte", ["كولد برو توت أزرق", "Blueberry cold brew"], ["كولد برو بالتوت الأزرق وشوية لبن.", "Cold brew with blueberry and a little milk."], [syrup("blueberry", 30)], [ml(120, "كولد برو", "cold brew coffee"), milk(60)]),

  // Hot chocolate and steamed milk
  hotMilk("dark-chocolate-cocoa", "dark-hot-chocolate", ["هوت شوكليت", "Hot chocolate"], ["هوت شوكليت تقيل بصوص الشوكولاتة.", "A rich hot chocolate made with chocolate sauce."], [topping("chocolate", 45)], [steamed(180)]),
  hotMilk("chocolate-covered-strawberry-cocoa", "strawberry-hot-chocolate", ["هوت شوكليت فراولة", "Strawberry hot chocolate"], ["شوكولاتة سخنة بطعم الفراولة.", "Hot chocolate with a strawberry taste."], [topping("chocolate", 45), syrup("strawberry", 22.5)], [steamed(180)]),
  hotMilk("peppermint-cocoa", "mint-hot-chocolate", ["هوت شوكليت نعناع", "Mint hot chocolate"], ["شوكولاتة سخنة ونعناع أبيض.", "Hot chocolate and white mint."], [topping("chocolate", 45), syrup("white-mint", 22.5)], [steamed(180)]),
  hotMilk("dubai-hot-chocolate", "dubai-hot-chocolate", ["هوت شوكليت دبي", "Dubai hot chocolate"], ["شوكولاتة وفستق سخنين لليالي الشتا.", "Warm chocolate and pistachio for winter nights."], [topping("chocolate", 30), syrup("pistachio", 15)], [steamed(180)]),
  hotMilk("salted-caramel-buttered-cocoa", "caramel-hot-chocolate", ["هوت شوكليت كراميل", "Caramel hot chocolate"], ["شوكولاتة غامقة مع سيرب كراميل.", "Dark chocolate with caramel syrup."], [topping("chocolate", 30), syrup("caramel", 22.5)], [steamed(240)]),
  hotMilk("cookie-butter-white-cocoa", "cinnamon-biscuit-white-hot-chocolate", ["هوت شوكليت أبيض بالبسكويت", "White hot chocolate with cinnamon biscuit"], ["شوكولاتة بيضاء وبسكويت بالقرفة.", "White chocolate and cinnamon biscuit."], [topping("white-chocolate", 30), topping("cinnamon-biscuit", 30)], [steamed(180)]),
  hotMilk("peppermint-bark-hot-chocolate", "white-hot-chocolate-mint", ["هوت شوكليت أبيض بالنعناع", "White hot chocolate with mint"], ["شوكولاتة بيضاء كريمي ونعناع أبيض.", "Creamy white chocolate and white mint."], [topping("white-chocolate", 30), syrup("white-mint", 22.5)], [steamed(180)]),
  hotMilk("holiday-cocoa-mint", "green-mint-white-hot-chocolate", ["هوت شوكليت أبيض بالنعناع الأخضر", "White hot chocolate with green mint"], ["نعناع أخضر وشوكولاتة بيضاء ولبن سخن.", "Green mint, white chocolate and hot milk."], [syrup("green-mint", 30), topping("white-chocolate", 30)], [steamed(240)]),
  hotMilk("golden-ticket-toasted-steamer", "marshmallow-steamer", ["لبن سخن بالمارشميلو", "Toasted marshmallow steamer"], ["مشروب دافي من غير قهوة.", "A warm drink without coffee."], [syrup("toasted-marshmallow", 30)], [steamed(180)]),
  hotMilk("shamrock-steamer", "green-mint-steamer", ["لبن سخن بالنعناع الأخضر", "Green mint steamer"], ["لبن سخن ونعناع أخضر، هادي قبل النوم.", "Hot milk and green mint, calm and simple."], [syrup("green-mint", 30)], [steamed(180)]),

  // Mojitos
  cold("https://www.chefspoint.in/blue-curacao-syrup-mocktails", "blue-curacao-mojito", ["موهيتو بلو كوراساو", "Blue Curaçao mojito"], ["موهيتو أزرق منعش بالنعناع والليمون، نجم الصيف في أي كافيه.", "A refreshing blue mojito with mint and lime: a summer favorite."], [syrup("blue-curacao", 20)], [mint(6), lemon(10), soda(150)]),
  cold("santas-midnight-mocktail", "classic-mojito", ["موهيتو كلاسيك", "Classic mojito"], ["ليمون ونعناع وصودا، الأصل اللي بيتطلب كل يوم.", "Lime, mint and soda: the original everyone orders."], [syrup("mojito", 22.5)], [mint(6), lemon(22.5), soda(120)]),
  // The source of this one and of the blueberry and coconut mojitos adds rum: left out, and the soda fills its place.
  cold("strawberry-mojito", "strawberry-mojito", ["موهيتو فراولة", "Strawberry mojito"], ["موهيتو أحمر منعش بالفراولة والنعناع.", "A refreshing red mojito with strawberry and mint."], [syrup("strawberry", 30), syrup("mojito", 15)], [mint(3), lemon(15), soda(150)]),
  cold("blueberry-mojito", "blueberry-mojito", ["موهيتو توت أزرق", "Blueberry mojito"], ["توت أزرق بيور مع نعناع وليمون.", "Blueberry pure sauce with mint and lime."], [pure("blueberry", 30)], [mint(8), lemon(15), soda(150)]),
  cold("coconut-nojito", "coconut-mojito", ["موهيتو جوز هند", "Coconut mojito"], ["موهيتو كريمي خفيف بجوز الهند والنعناع.", "A lightly creamy mojito with coconut and mint."], [pure("coconut", 30)], [mint(8), lemon(30), soda(150)]),
  cold("pomegranate-nojito", "pomegranate-mojito", ["موهيتو رمان", "Pomegranate mojito"], ["رمان وليمون ونعناع بتوازن حلو.", "Pomegranate, lime and mint in balance."], [syrup("pomegranate", 22.5), syrup("mojito", 7.5)], [lemon(30), soda(150)]),
  cold("pink-flamingo", "watermelon-mojito", ["موهيتو بطيخ", "Watermelon mojito"], ["طعم الصيف في كوباية ساقعة.", "Summer in a cold glass."], [syrup("watermelon", 15), syrup("mojito", 15)], [lemon(15), soda(150)]),
  cold("kiwi-fauxjito", "kiwi-mojito", ["موهيتو كيوي", "Kiwi mojito"], ["كيوي حامض وحلو مع ورق نعناع فريش.", "Sweet and tangy kiwi with fresh mint leaves."], [pure("kiwi", 30)], [mint(6), lemon(15), soda(150)]),
  // The source uses one mango and passion fruit flavoring, 20 ml: split here between our two sauces.
  cold("https://fliphtml5.com/flvzu/axpj/MONIN_No_&_Low_Alcohol_Recipe_Toolkit/", "passion-mango-mojito", ["موهيتو باشن فروت ومانجو", "Passion fruit mango mojito"], ["موهيتو استوائي، حامض وحلو.", "A tropical mojito, sweet and tangy."], [syrup("mojito", 30), pure("passion-fruit", 10), pure("mango", 10)], [mint(5), lemon(20), soda(125)]),
  cold("raspberry-mint-lemonade", "raspberry-mojito-lemonade", ["ليمونادة موهيتو وتوت أحمر", "Raspberry mojito lemonade"], ["ليمونادة بالنعناع والتوت الأحمر.", "Lemonade with mint and raspberry."], [syrup("raspberry", 15), syrup("mojito", 15)], [lemonade(180)]),
  cold(uk("Blue_Curacao"), "blue-mojito-lemonade", ["ليمونادة موهيتو زرقا", "Blue mojito lemonade"], ["بلو كوراساو وموهيتو على ليمونادة ساقعة.", "Blue Curaçao and mojito over cold lemonade."], [syrup("blue-curacao", 20), syrup("mojito", 20)], [lemon(15), lemonade(200)]),
  cold(uk("Pure_Sugar_Cane"), "sugar-cane-mojito", ["موهيتو قصب", "Sugar cane mojito"], ["موهيتو أصلي بحلاوة القصب.", "A true mojito sweetened with sugar cane."], [syrup("sugar-cane", 25)], [mint(8), x("2 قطع ليمون", "2 lime pieces"), lemonade(40), soda(120)]),
  cold("strawberry-mint-soda", "strawberry-lime-mint-soda", ["صودا فراولة ونعناع", "Strawberry mint soda"], ["فراولة ونعناع أخضر ولمسة ليمون.", "Strawberry, green mint and a touch of lime."], [syrup("strawberry", 30), syrup("green-mint", 5)], [lemon(15), soda(150)]),

  // Sodas
  cold("https://www.chefspoint.in/blue-curacao-syrup-mocktails", "blue-curacao-soda", ["صودا بلو لاجون", "Blue lagoon soda"], ["بلو كوراساو وليمون وصودا، بيلفت النظر.", "Blue Curaçao, lemon and soda that turns heads."], [syrup("blue-curacao", 30)], [lemon(10), soda(150)]),
  cold("https://www.chefspoint.in/blue-curacao-syrup-mocktails", "blue-pineapple-soda", ["صودا بلو كوراساو وأناناس", "Blue pineapple soda"], ["لون البحر وطعم الأناناس.", "The color of the sea with a pineapple taste."], [syrup("blue-curacao", 30)], [pineJuice(60), soda(100)]),
  cold("casa-amore-cooler", "blue-coconut-soda", ["صودا بلو كوراساو وجوز هند", "Blue coconut soda"], ["جوز هند وبلو كوراساو وأناناس، مشروب بحر.", "Coconut, blue Curaçao and pineapple: a beach drink."], [syrup("blue-curacao", 15), syrup("coconut", 22.5)], [pineJuice(30), soda(120)]),
  cold(uk("Pina_Colada"), "blue-colada-soda", ["صودا بلو كولادا", "Blue colada soda"], ["بينا كولادا وبلو كوراساو على صودا ساقعة.", "Piña colada and blue Curaçao over cold soda."], [syrup("pina-colada", 25), syrup("blue-curacao", 10)], [soda(200)]),
  cold(uk("Orange_Curacao"), "triple-sec-blue-tonic", ["تونيك تريبل سك وبلو كوراساو", "Triple sec blue tonic"], ["تونيك بالحمضيات ولون أزرق فاتح.", "A citrus tonic with a light blue color."], [syrup("triple-sec", 30), syrup("blue-curacao", 10)], [lemon(10), tonic(150)]),
  cold("pomegranate-hand-crafted-soda", "pomegranate-soda", ["صودا رمان", "Pomegranate soda"], ["صودا رمان بلون أحمر غني.", "A pomegranate soda with a rich red color."], [syrup("pomegranate", 15)], [lemon(15), soda(210)]),
  cold("goosebumps-punch", "green-apple-soda", ["صودا تفاح أخضر", "Green apple soda"], ["تفاح أخضر حامض وحلو مع الصودا.", "Sweet and tangy green apple with soda."], [pure("green-apple", 30)], [soda(210)]),
  cold("kiwi-soda", "kiwi-soda", ["صودا كيوي", "Kiwi soda"], ["كيوي وصودا، بسيطة ومنعشة.", "Kiwi and soda, simple and fresh."], [pure("kiwi", 30)], [soda(210)]),
  cold("kiwi-coconut-soda", "kiwi-coconut-soda", ["صودا كيوي وجوز هند", "Kiwi coconut soda"], ["كيوي حامض مع جوز هند ناعم.", "Tangy kiwi with smooth coconut."], [pure("kiwi", 30), syrup("coconut", 7.5)], [soda(180)]),
  cold("pineapple-soda", "pineapple-soda", ["صودا أناناس", "Pineapple soda"], ["أناناس وصودا على ثلج كتير.", "Pineapple and soda over plenty of ice."], [syrup("pineapple", 30)], [soda(210)]),
  cold("pina-colada-soda", "pina-colada-soda", ["صودا أناناس وجوز هند", "Pineapple coconut soda"], ["طعم البينا كولادا بفوران الصودا.", "The piña colada taste with soda bubbles."], [syrup("pineapple", 15), syrup("coconut", 15)], [soda(210)]),
  cold("https://www.torani.com/recipes/torani-tropical-breeze", "tropical-breeze-soda", ["صودا النسيم الاستوائي", "Tropical breeze soda"], ["موز وأناناس وجوز هند مع صودا.", "Banana, pineapple and coconut with soda."], [syrup("banana", 15), syrup("pineapple", 7.5), syrup("coconut", 7.5)], [soda(240)]),
  cold("https://www.torani.com/node/37565", "strawberry-banana-soda", ["صودا فراولة وموز", "Strawberry banana soda"], ["موز وفراولة وفانيليا، طعمها زي اللبان.", "Banana, strawberry and vanilla that taste like bubble gum."], [syrup("banana", 15), syrup("strawberry", 7.5), syrup("vanilla", 7.5)], [soda(240)]),
  cold("https://www.torani.com/recipes/berry-blast-soda", "berry-blast-soda", ["صودا التوت", "Berry blast soda"], ["فراولة وتوت أحمر مع صودا ساقعة.", "Strawberry and raspberry with cold soda."], [syrup("strawberry", 15), syrup("raspberry", 15)], [soda(240)]),
  cold("organic-raspberry-soda", "raspberry-soda", ["صودا توت أحمر", "Raspberry soda"], ["توت أحمر وصودا، لونها يفتح النفس.", "Raspberry and soda with an inviting color."], [syrup("raspberry", 30)], [soda(210)]),
  cold("raspberry-white-peach-italian-soda", "raspberry-peach-soda", ["صودا توت أحمر وخوخ", "Raspberry peach soda"], ["خوخ حلو وتوت حامض مع صودا.", "Sweet peach and tangy raspberry with soda."], [syrup("raspberry", 30), syrup("peach", 15)], [soda(210)]),
  cold("handcrafted-summer-fruit-soda", "cherry-peach-soda", ["صودا كريز وخوخ", "Cherry peach soda"], ["فاكهة الصيف في كوباية ساقعة.", "Summer fruit in a cold glass."], [syrup("cherry", 15), syrup("peach", 15)], [soda(210)]),
  cold("blackberry-sage-soda", "blackberry-soda", ["صودا توت أسود", "Blackberry soda"], ["توت أسود غامق ولمسة ليمون.", "Deep blackberry and a touch of lime."], [syrup("blackberry", 30)], [lemon(15), soda(180)]),
  cold("berry-dream-soda", "blackberry-vanilla-soda", ["صودا توت أسود وفانيليا", "Blackberry vanilla soda"], ["توت أسود وفانيليا، صودا كريمي الطعم.", "Blackberry and vanilla: a soda with a creamy taste."], [syrup("blackberry", 15), syrup("vanilla", 15)], [soda(210)]),
  cold("mellow-blackberry-smash", "blackberry-marshmallow-soda", ["صودا توت أسود ومارشميلو", "Blackberry marshmallow soda"], ["مشروب صغير مركز بالتوت والمارشميلو.", "A short, intense drink with blackberry and marshmallow."], [syrup("blackberry", 15), syrup("toasted-marshmallow", 15)], [lemon(15), soda(60)]),
  cold("https://fsws.gov.mt/wp-content/uploads/2025/12/Mocktails-Booklet.pdf", "apple-blackberry-soda", ["صودا تفاح أخضر وتوت أسود", "Green apple blackberry soda"], ["تفاح أخضر وتوت أسود على صودا.", "Green apple and blackberry with soda."], [syrup("blackberry", 12), pure("green-apple", 24)], [soda(200)]),
  cold("watermelon-lime-sparkling-water", "watermelon-lime-soda", ["صودا بطيخ وليمون", "Watermelon lime soda"], ["بطيخ خفيف مع سيرب ليمون.", "Light watermelon with lemon syrup."], [syrup("watermelon", 22.5), syrup("lemon", 7.5)], [soda(210)]),
  cold("http://attachments.qcc.com.au/products/files/SYFS05%5B71%5D.pdf", "red-fruit-soda", ["صودا فراولة وبطيخ", "Strawberry watermelon soda"], ["صودا حمرا بالفراولة ولمسة بطيخ.", "A red soda with strawberry and a touch of watermelon."], [pure("strawberry", 30), syrup("watermelon", 5)], [soda(180)]),
  cold("vanilla-creme-soda", "vanilla-creme-soda", ["كريم صودا فانيليا", "Vanilla cream soda"], ["الكريم صودا الكلاسيك بسيرب الفانيليا.", "The classic cream soda with vanilla syrup."], [syrup("vanilla", 30)], [soda(210)]),
  cold("cherry-vanilla-dirty-soda", "cherry-vanilla-soda", ["صودا كريز وفانيليا بالكريمة", "Cherry vanilla dirty soda"], ["مشروب غازي بكريز وفانيليا وشوية كريمة.", "Lemon-lime soda with cherry, vanilla and a little cream."], [syrup("cherry", 7.5), syrup("vanilla", 7.5)], [lemonSoda(180), cream(30)], ["قلّب بهدوء عشان الكريمة تنزل خطوط.", "Stir gently so the cream falls in ribbons."]),
  cold("strawberry-coconut-dirty-soda", "strawberry-coconut-soda", ["صودا فراولة وجوز هند", "Strawberry coconut soda"], ["فراولة وجوز هند مع مشروب غازي بالليمون.", "Strawberry and coconut with lemon-lime soda."], [syrup("strawberry", 7.5), syrup("coconut", 7.5)], [lemonSoda(210)]),
  cold("peach-dirty-soda", "peach-cream-soda", ["صودا خوخ بالكريمة", "Peach cream soda"], ["خوخ وصودا وكريمة خفيفة على الوش.", "Peach, soda and light cream on top."], [syrup("peach", 15)], [lemonSoda(150), cream(60)], ["قلّب بهدوء عشان الكريمة تنزل خطوط.", "Stir gently so the cream falls in ribbons."]),
  cold("peach-sicle", "peach-vanilla-soda", ["صودا خوخ وفانيليا بالكريمة", "Peach vanilla cream soda"], ["خوخ وفانيليا وكريمة وصودا.", "Peach, vanilla, cream and soda."], [syrup("peach", 15), syrup("vanilla", 15)], [cream(60), soda(120)]),
  cold("white-chocolate-mint-soda", "white-chocolate-mint-soda", ["صودا شوكولاتة بيضاء ونعناع", "White chocolate mint soda"], ["صودا كريمي بنعناع أبيض.", "A creamy soda with white mint."], [syrup("white-mint", 15), topping("white-chocolate", 15)], [cream(60), soda(120)]),
  cold("cinnamon-caramel-creme-soda", "caramel-cream-soda", ["كريم صودا كراميل", "Caramel cream soda"], ["كراميل وكريمة وصودا.", "Caramel, cream and soda."], [syrup("caramel", 30)], [cream(45), soda(150)]),
  cold("green-mint-fizz", "green-mint-pistachio-fizz", ["صودا نعناع أخضر وفستق", "Green mint pistachio fizz"], ["مشروب أخضر كريمي بالنعناع والفستق.", "A creamy green drink with mint and pistachio."], [syrup("green-mint", 22.5), syrup("pistachio", 15)], [cream(60), soda(60)]),
  cold(uk("Pure_Sugar_Cane"), "sugar-cane-tonic", ["تونيك قصب وليمون", "Sugar cane lemon tonic"], ["قصب وليمون على تونيك ساقع.", "Sugar cane and lemon over cold tonic."], [syrup("sugar-cane", 25)], [x("3 قطع ليمون", "3 lemon pieces"), tonic(120)]),
  cold("mojito-mint-sparkling-water", "sugar-cane-lime-soda", ["صودا قصب ونعناع", "Sugar cane mint soda"], ["قصب وليمون ونعناع مع صودا.", "Sugar cane, lemon and mint with soda."], [syrup("sugar-cane", 15), syrup("lemon", 7.5)], [mint(6), soda(180)]),

  // Cola
  cold(COLA_PAGE, "cherry-cola-soda", ["كولا كريز", "Cherry cola"], ["كولا بالكريز على ثلج كتير.", "Cola with cherry over plenty of ice."], [syrup("cola", 30), syrup("cherry", 30)], [soda(210)]),
  // The colas below take the same 30 ml of syrup and 210 ml of soda for the ready-made cola of their source.
  cold("coconut-cola-dirty-soda", "coconut-cola", ["كولا جوز هند", "Coconut cola"], ["كولا ولمسة جوز هند.", "Cola with a touch of coconut."], [syrup("cola", 30), syrup("coconut", 15)], [soda(210)]),
  cold("skinny-vanilla-cola", "vanilla-cola", ["كولا فانيليا", "Vanilla cola"], ["كولا ناعمة بطعم الفانيليا.", "A smooth cola with vanilla."], [syrup("cola", 30), syrup("vanilla", 30)], [soda(210)]),
  cold("pome-summer-cola", "pomegranate-cola", ["كولا رمان", "Pomegranate cola"], ["كولا بلمسة رمان حامضة.", "Cola with a tangy pomegranate touch."], [syrup("cola", 30), syrup("pomegranate", 22.5)], [soda(210)]),
  cold("chocolate-raspberry-soda", "chocolate-raspberry-cola", ["كولا شوكولاتة وتوت أحمر", "Chocolate raspberry cola"], ["كولا بشوكولاتة وتوت أحمر.", "Cola with chocolate and raspberry."], [syrup("cola", 30), syrup("chocolate", 7.5), syrup("raspberry", 7.5)], [soda(210)]),
  cold("smores-dirty-soda", "marshmallow-cola", ["كولا مارشميلو بالكريمة", "Marshmallow cream cola"], ["كولا ومارشميلو محمص وكريمة.", "Cola, toasted marshmallow and cream."], [syrup("cola", 30), syrup("toasted-marshmallow", 15)], [soda(180), cream(30)], ["قلّب بهدوء عشان الكريمة تنزل خطوط.", "Stir gently so the cream falls in ribbons."]),
  cold(MONIN_AZ, "blackberry-cola", ["كولا توت أسود", "Blackberry cola"], ["كولا وتوت أسود وليمون.", "Cola, blackberry and lemon."], [syrup("cola", 20), syrup("blackberry", 20)], [x("2 قطع ليمون", "2 lime pieces"), soda(150)]),
  milkshake("bugs-in-a-barrel-cherry-float", "cherry-cola-float", ["فلوت كولا وكريز", "Cherry cola float"], ["آيس كريم فانيليا عايم في كولا بالكريز.", "Vanilla ice cream floating in cherry cola."], [syrup("cola", 15), pure("cherry", 15)], [soda(105), scoops(2)]),

  // Lemonades
  cold("blue-hawaii-lemonade", "blue-curacao-lemonade", ["ليمونادة بلو كوراساو", "Blue Curaçao lemonade"], ["ليمونادة زرقا بلون الصيف.", "A blue lemonade in the color of summer."], [syrup("blue-curacao", 22.5)], [lemonade(210)]),
  cold("passion-of-the-sea", "blue-passion-lemonade", ["ليمونادة بلو كوراساو وباشن فروت", "Blue passion fruit lemonade"], ["كوباية كبيرة بلون البحر وطعم الباشن فروت.", "A tall glass with a sea color and passion fruit."], [syrup("blue-curacao", 20), syrup("passion-fruit", 10)], [lemonade(100), lemonSoda(70)]),
  cold("sugar-free-strawberry-lemonade", "strawberry-lemonade", ["ليمونادة فراولة", "Strawberry lemonade"], ["ليمونادة وردي بطعم الفراولة.", "A pink lemonade with strawberry."], [syrup("strawberry", 45)], [lemon(45), ml(120, "مياه باردة", "cold water")]),
  cold("wild-about-berry-lemonade", "mixberry-lemonade", ["ليمونادة ميكس بيري", "Mixberry lemonade"], ["ليمونادة بالتوت المشكل، لونها يفتح النفس.", "Lemonade with mixed berries and a lovely color."], [pure("mixberry", 30)], [lemonade(210)]),
  cold("melon-berry-fizz", "mixberry-watermelon-fizz", ["صودا ميكس بيري وبطيخ", "Mixberry watermelon fizz"], ["بطيخ وتوت مشكل وليمون على صودا.", "Watermelon, mixed berries and lemon over soda."], [pure("mixberry", 15), pure("watermelon", 15)], [lemon(15), soda(180)]),
  cold("wildberry-tea", "mixberry-iced-tea", ["آيس تي ميكس بيري", "Mixberry iced tea"], ["شاي ساقع بطعم التوت المشكل.", "Iced tea with mixed berries."], [pure("mixberry", 30)], [tea(240)]),
  cold("wildberry-peach-tea", "mixberry-peach-iced-tea", ["آيس تي ميكس بيري وخوخ", "Mixberry peach iced tea"], ["خوخ وتوت مشكل في شاي ساقع.", "Peach and mixed berries in iced tea."], [pure("mixberry", 15), syrup("peach", 15)], [tea(240)]),
  blended("ripe-wildberry-smoothie", "mixberry-smoothie", ["سموزي ميكس بيري", "Mixberry smoothie"], ["توت مشكل ولبن مضروبين بالثلج.", "Mixed berries and milk blended with ice."], [pure("mixberry", 60)], [milk(150)]),
  blended("fruit-yogurt-smoothie", "mixberry-yogurt-smoothie", ["سموزي زبادي بالميكس بيري", "Mixberry yogurt smoothie"], ["زبادي وتوت مشكل، تقيل وكريمي.", "Yogurt and mixed berries, thick and creamy."], [pure("mixberry", 90)], [milk(60), yogurt(90)]),
  blended("blackberry-smoothie", "blackberry-yogurt-smoothie", ["سموزي زبادي بالتوت الأسود", "Blackberry yogurt smoothie"], ["توت أسود وزبادي وموز، تقيل وكريمي.", "Blackberry, yogurt and banana, thick and creamy."], [pure("blackberry", 45)], [yogurt(120), HALF_BANANA, milk(90)]),
  cold("summer-lemonade-1", "blueberry-lemonade", ["ليمونادة توت أزرق", "Blueberry lemonade"], ["توت أزرق وليمون بلون مميز.", "Blueberry and lemon with a striking color."], [syrup("blueberry", 22.5)], [lemonade(210)]),
  cold("mango-blackberry-lemonade", "mango-blackberry-lemonade", ["ليمونادة توت أسود ومانجو", "Blackberry mango lemonade"], ["توت أسود وشوية مانجو على ليمونادة.", "Blackberry and a little mango over lemonade."], [syrup("blackberry", 15), syrup("mango", 7.5)], [lemonade(210)]),
  cold("blackberry-watermelon-lemonade", "blackberry-watermelon-lemonade", ["ليمونادة توت أسود وبطيخ", "Blackberry watermelon lemonade"], ["توت أسود غامق وبطيخ حلو.", "Deep blackberry and sweet watermelon."], [syrup("blackberry", 22.5), syrup("watermelon", 15)], [lemonade(210)]),
  cold("black-cherry-limeade", "cherry-limeade", ["ليمونادة كريز", "Cherry limeade"], ["كريز بيور وليمون زيادة.", "Cherry pure sauce with extra lime."], [pure("cherry", 30)], [lemon(15), lemonade(180)]),
  cold("jingles-lemonade", "cherry-vanilla-lemonade", ["ليمونادة كريز وفانيليا", "Cherry vanilla lemonade"], ["حموضة الكريز مع نعومة الفانيليا.", "Tangy cherry with soft vanilla."], [syrup("cherry", 15), syrup("vanilla", 15)], [lemonade(210)]),
  cold("olympic-lemonade-green", "green-apple-lemonade", ["ليمونادة تفاح أخضر", "Green apple lemonade"], ["تفاح أخضر وليمون، حامضة ومنعشة.", "Green apple and lemon, tart and fresh."], [pure("green-apple", 30)], [lemonade(210)]),
  cold("apple-pome-lemonade", "apple-pome-lemonade", ["ليمونادة تفاح أخضر ورمان", "Apple pomegranate lemonade"], ["تفاح أخضر وعصير رمان على ليمونادة.", "Green apple and pomegranate juice over lemonade."], [pure("green-apple", 15)], [ml(30, "عصير رمان", "pomegranate juice"), lemonade(180)]),
  cold("green-apple-lemonade", "green-apple-mint-lemonade", ["ليمونادة تفاح أخضر ونعناع", "Green apple mint lemonade"], ["تفاح ونعناع وجنجر إيل.", "Apple, mint and ginger ale."], [pure("green-apple", 15), syrup("green-mint", 5)], [lemonade(90), ml(30, "جنجر إيل", "ginger ale")]),
  cold("sparkling-green-mint-lemonade", "mint-lemonade", ["ليمونادة نعناع", "Mint lemonade"], ["ليمون بالنعناع زي ما بنحبه في الحر.", "Lemon and mint, just right for a hot day."], [syrup("green-mint", 15)], [lemonade(120), soda(60)]),
  cold("kiss-me-im-kiwi", "kiwi-lemonade", ["ليمونادة كيوي", "Kiwi lemonade"], ["ليمونادة خضرا منعشة بطعم الكيوي.", "A fresh green lemonade with kiwi."], [pure("kiwi", 22.5)], [lemonade(210)]),
  cold("kiwi-strawberry-lemonade", "kiwi-strawberry-lemonade", ["ليمونادة فراولة وكيوي", "Strawberry kiwi lemonade"], ["فراولة حلوة ولمسة كيوي.", "Sweet strawberry and a touch of kiwi."], [syrup("strawberry", 22.5), pure("kiwi", 7.5)], [lemonade(210)]),
  cold("spicy-mango-lemonade", "mango-lemonade", ["ليمونادة مانجو", "Mango lemonade"], ["مانجو وليمون، الصيف كله في كوباية.", "Mango and lemon: the whole summer in a glass."], [syrup("mango", 22.5)], [lemonade(210)]),
  cold("tropical-passion-pride", "mango-passion-lemonade", ["ليمونادة مانجو وباشن فروت", "Mango passion fruit lemonade"], ["مانجو وباشن فروت بيور مع صودا.", "Mango and passion fruit pure sauces with soda."], [pure("mango", 15), pure("passion-fruit", 15)], [lemonade(120), soda(60)]),
  cold("passion-fruit-lemonade", "passion-fruit-lemonade", ["ليمونادة باشن فروت", "Passion fruit lemonade"], ["حامضة وحلوة ولونها دهبي.", "Sweet, tangy and golden."], [syrup("passion-fruit", 22.5)], [lemonade(210)]),
  cold("puck-drop-punch", "passion-pineapple-lemonade", ["ليمونادة باشن فروت وأناناس", "Passion fruit pineapple lemonade"], ["باشن فروت وعصير أناناس وليمونادة.", "Passion fruit, pineapple juice and lemonade."], [syrup("passion-fruit", 30)], [pineJuice(90), lemonade(90)]),
  cold("sunset-lemonade", "peach-lemonade", ["ليمونادة خوخ", "Peach lemonade"], ["خوخ وليمون بلون الغروب.", "Peach and lemon in sunset colors."], [syrup("peach", 22.5)], [lemonade(210)]),
  cold("georgia-sunset", "peach-pomegranate-lemonade", ["ليمونادة خوخ ورمان", "Peach pomegranate lemonade"], ["لونين فوق بعض: خوخ ورمان.", "Two colors in one glass: peach and pomegranate."], [syrup("peach", 22.5), syrup("pomegranate", 7.5)], [lemonade(90), soda(90)]),
  cold("sparkling-pineapple-lemonade", "pineapple-lemonade", ["ليمونادة أناناس فوارة", "Sparkling pineapple lemonade"], ["أناناس وليمونادة وصودا.", "Pineapple, lemonade and soda."], [syrup("pineapple", 30)], [lemonade(120), soda(60)]),
  cold("pomegranate-limeade", "pomegranate-lemonade", ["ليمونادة رمان", "Pomegranate lemonade"], ["رمان وليمون زيادة للي بيحب الحامض.", "Pomegranate and extra lime for lovers of sour."], [syrup("pomegranate", 30)], [lemon(30), lemonade(120)]),
  cold("watermelon-lemonade", "watermelon-lemonade", ["ليمونادة بطيخ", "Watermelon lemonade"], ["بطيخ وليمون وثلج، منعشة وخفيفة.", "Watermelon, lemon and ice: light and refreshing."], [pure("watermelon", 30)], [lemonade(210)]),
  cold("pomegranate-watermelon-lemonade", "pomegranate-watermelon-lemonade", ["ليمونادة بطيخ ورمان", "Watermelon pomegranate lemonade"], ["بطيخ بيور مع عصير رمان.", "Watermelon pure sauce with pomegranate juice."], [pure("watermelon", 15)], [ml(30, "عصير رمان", "pomegranate juice"), lemonade(150)]),
  cold("coconut-limeade", "coconut-limeade", ["ليمونادة جوز هند", "Coconut limeade"], ["جوز هند وليمون ومشروب غازي.", "Coconut, lemon and lemon-lime soda."], [pure("coconut", 15), syrup("lemon", 15)], [lemonSoda(210)]),
  cold("tart-cherry-coconut-limeade", "cherry-coconut-limeade", ["ليمونادة كريز وجوز هند", "Cherry coconut limeade"], ["كريز وجوز هند وعصير ليمون.", "Cherry, coconut and lime juice."], [syrup("cherry", 15), pure("coconut", 15)], [lemon(15), lemonSoda(210)]),
  cold("blue-ocean-limeade", "blue-ocean-limeade", ["ليمونادة المحيط الأزرق", "Blue ocean limeade"], ["جوز هند كتير وبلو كوراساو وليمون.", "Plenty of coconut, blue Curaçao and lime."], [pure("coconut", 75), syrup("blue-curacao", 22.5)], [lemon(45), lemonade(60)]),
  cold("fresh-handcrafted-lemonade", "sugar-cane-lemonade", ["ليمونادة قصب", "Sugar cane lemonade"], ["ليمونادة بيتي بحلاوة القصب.", "Homemade lemonade sweetened with sugar cane."], [syrup("sugar-cane", 60)], [lemon(60), ml(120, "مياه باردة", "cold water")]),
  cold(uk("Bubblegum"), "bubble-gum-lemonade", ["ليمونادة بابل جام", "Bubble gum lemonade"], ["ليمونادة مرحة بطعم البابل جام.", "A playful lemonade with a bubble gum taste."], [syrup("bubble-gum", 30)], [cranberry(20), lemon(10), lemonade(120)]),

  // Iced tea
  cold("white-peach-iced-tea", "peach-iced-tea", ["آيس تي خوخ", "Peach iced tea"], ["شاي ساقع بالخوخ، سهل وسريع.", "Iced tea with peach, quick and easy."], [syrup("peach", 30)], [tea(210)]),
  cold("orchard-peach-tea", "orchard-peach-tea", ["آيس تي خوخ بيور", "Orchard peach tea"], ["شاي بصوص الخوخ البيور، قوامه أغنى.", "Tea with peach pure sauce and a fuller body."], [pure("peach", 30)], [tea(240)]),
  cold("sparkling-black-raspberry-tea", "raspberry-iced-tea", ["آيس تي توت أحمر فوار", "Sparkling raspberry iced tea"], ["شاي بالتوت الأحمر وشوية صودا.", "Raspberry tea with a splash of soda."], [syrup("raspberry", 30)], [tea(150), soda(60)]),
  cold("raspberry-mint-tea", "raspberry-mint-tea", ["آيس تي توت أحمر ونعناع", "Raspberry mint iced tea"], ["توت أحمر ولمسة موهيتو على شاي.", "Raspberry and a touch of mojito over tea."], [syrup("raspberry", 15), syrup("mojito", 7.5)], [tea(210)]),
  cold("passion-fruit-iced-tea", "passion-fruit-iced-tea", ["آيس تي باشن فروت", "Passion fruit iced tea"], ["شاي ساقع بلمسة استوائية.", "Iced tea with a tropical touch."], [syrup("passion-fruit", 30)], [tea(210)]),
  cold("mango-passion-fruit-iced-tea", "mango-passion-iced-tea", ["آيس تي مانجو وباشن فروت", "Mango passion fruit iced tea"], ["مانجو وباشن فروت على شاي ساقع.", "Mango and passion fruit over cold tea."], [syrup("mango", 15), syrup("passion-fruit", 15)], [tea(210)]),
  cold("keto-mango-iced-tea", "mango-iced-tea", ["آيس تي مانجو", "Mango iced tea"], ["شاي ساقع بطعم المانجو.", "Iced tea with a mango taste."], [syrup("mango", 30)], [tea(180)]),
  cold("mango-milk-tea", "mango-milk-tea", ["شاي بلبن ومانجو", "Mango milk tea"], ["شاي ولبن ساقع ومانجو.", "Tea, cold milk and mango."], [syrup("mango", 30)], [tea(120), milk(60)]),
  cold("strawberry-tea", "strawberry-tea", ["آيس تي فراولة", "Strawberry iced tea"], ["شاي ساقع بالفراولة.", "Iced tea with strawberry."], [syrup("strawberry", 30)], [tea(240)]),
  cold("strawberry-peach-tea", "strawberry-peach-tea", ["آيس تي فراولة وخوخ", "Strawberry peach iced tea"], ["فراولة بيور وخوخ على شاي.", "Strawberry pure sauce and peach over tea."], [pure("strawberry", 15), syrup("peach", 7.5)], [tea(210)]),
  cold("blackberry-teade", "blackberry-tea-lemonade", ["شاي بالليمونادة وتوت أسود", "Blackberry tea lemonade"], ["نص شاي ونص ليمونادة وتوت أسود.", "Tea and lemonade with blackberry."], [syrup("blackberry", 30)], [lemonade(60), tea(150)]),
  cold("berry-peach-tea", "berry-peach-tea", ["آيس تي توت أسود وخوخ", "Blackberry peach iced tea"], ["توت أسود وخوخ على شاي ساقع.", "Blackberry and peach over cold tea."], [syrup("blackberry", 15), syrup("peach", 15)], [tea(240)]),
  cold("cherry-iced-tea", "cherry-iced-tea", ["آيس تي كريز", "Cherry iced tea"], ["شاي بالكريز وشريحة ليمون.", "Cherry tea with a slice of lemon."], [syrup("cherry", 30)], [tea(150)], ["زيّن بشريحة ليمون.", "Garnish with a lemon slice."]),
  cold("cherry-hibiscus-milk-tea", "cherry-hibiscus-tea", ["كركديه بالكريز وجوز الهند", "Cherry hibiscus with coconut milk"], ["كركديه ساقع بكريز ولبن جوز هند.", "Cold hibiscus with cherry and coconut milk."], [pure("cherry", 30)], [ml(150, "كركديه بارد", "cold hibiscus tea"), ml(30, "لبن جوز هند", "coconut milk")]),
  cold("cherry-blossom-palmer", "cherry-almond-tea-lemonade", ["شاي بالليمونادة وكريز ولوز", "Cherry almond tea lemonade"], ["كريز ولمسة لوز على شاي وليمونادة.", "Cherry and a touch of almond over tea and lemonade."], [syrup("cherry", 15), syrup("almond", 7.5)], [lemonade(90), tea(90)]),
  cold("resolution-palmer", "cherry-apple-tea-lemonade", ["شاي بالليمونادة وكريز وتفاح", "Cherry apple tea lemonade"], ["كريز وتفاح أخضر على شاي وليمونادة.", "Cherry and green apple over tea and lemonade."], [pure("cherry", 15), pure("green-apple", 15)], [lemonade(90), tea(90)]),
  cold("country-apple-tea", "green-apple-iced-tea", ["آيس تي تفاح أخضر", "Green apple iced tea"], ["شاي ساقع بالتفاح الأخضر.", "Iced tea with green apple."], [pure("green-apple", 30)], [tea(210)]),
  cold("green-tea-goddess", "green-apple-green-tea", ["شاي أخضر بالتفاح", "Green apple green tea"], ["شاي أخضر وتفاح وليمون وصودا.", "Green tea, apple, lemon and soda."], [pure("green-apple", 30)], [lemon(7.5), greenTea(150), soda(30)]),
  cold("kiwi-green-tea-lemonade", "kiwi-green-tea-lemonade", ["شاي أخضر بالليمونادة وكيوي", "Kiwi green tea lemonade"], ["كيوي على شاي أخضر وليمونادة.", "Kiwi over green tea and lemonade."], [pure("kiwi", 30)], [greenTea(120), lemonade(120)]),
  cold("kiwi-apple-tea", "kiwi-apple-tea", ["شاي أخضر بالكيوي والتفاح", "Kiwi apple green tea"], ["كيوي وعصير تفاح وشاي أخضر.", "Kiwi, apple juice and green tea."], [pure("kiwi", 30)], [apple(30), greenTea(150)]),
  cold("watermelon-iced-tea", "watermelon-iced-tea", ["آيس تي بطيخ", "Watermelon iced tea"], ["شاي ساقع بالبطيخ البيور.", "Iced tea with watermelon pure sauce."], [pure("watermelon", 30)], [tea(210)]),
  cold("toasted-coconut-iced-tea", "coconut-iced-tea", ["آيس تي جوز هند", "Coconut iced tea"], ["شاي ساقع بطعم جوز الهند.", "Iced tea with a coconut taste."], [syrup("coconut", 30)], [tea(210)]),
  cold("tropical-tea", "coconut-pineapple-tea", ["آيس تي أناناس وجوز هند", "Pineapple coconut iced tea"], ["شاي استوائي بالأناناس وجوز الهند.", "A tropical tea with pineapple and coconut."], [syrup("pineapple", 15), syrup("coconut", 15)], [tea(210)]),
  cold("pineapple-iced-tea", "pineapple-iced-tea", ["آيس تي أناناس", "Pineapple iced tea"], ["شاي ساقع بالأناناس.", "Iced tea with pineapple."], [syrup("pineapple", 30)], [tea(210)]),
  cold("pomegranate-green-tea", "pomegranate-green-tea", ["شاي أخضر بالرمان", "Pomegranate green tea"], ["رمان وشاي أخضر ساقع.", "Pomegranate and cold green tea."], [syrup("pomegranate", 30)], [greenTea(180)]),
  cold("creole-mojito-iced-tea", "mojito-iced-tea", ["آيس تي موهيتو", "Mojito iced tea"], ["شاي بالنعناع والليمون.", "Tea with mint and lime."], [syrup("mojito", 30)], [lemon(15), tea(180)]),
  cold("grinch-green-tea", "green-mint-green-tea", ["شاي أخضر بالنعناع", "Green mint green tea"], ["شاي أخضر ونعناع وليمون.", "Green tea, mint and lemon."], [syrup("green-mint", 15)], [lemon(7.5), greenTea(150), soda(30)]),
  cold("creamy-green-tea", "green-mint-vanilla-tea", ["شاي أخضر بالنعناع والفانيليا", "Green mint vanilla tea"], ["نعناع أخضر وفانيليا على شاي أخضر.", "Green mint and vanilla over green tea."], [syrup("green-mint", 15), syrup("vanilla", 15)], [greenTea(210)]),
  cold(uk("Pure_Sugar_Cane"), "sugar-cane-iced-tea", ["شاي بالقصب", "Sugar cane iced tea"], ["شاي ساقع بحلاوة القصب.", "Iced tea sweetened with sugar cane."], [syrup("sugar-cane", 30)], [tea(240)]),

  // Smoothies and blended drinks
  blended("https://www.torani.com/recipes/mango-smoothie", "mango-smoothie", ["سموزي مانجو", "Mango smoothie"], ["سموزي مانجو تقيل وطعمه استوائي.", "A thick, tropical mango smoothie."], [pure("mango", 60)], [milk(120)]),
  blended("mango-strawberry-smoothie", "mango-strawberry-smoothie", ["سموزي مانجو وفراولة", "Mango strawberry smoothie"], ["فراولة كتير ولمسة مانجو مع زبادي.", "Plenty of strawberry and a touch of mango with yogurt."], [pure("strawberry", 60), pure("mango", 15)], [yogurt(135)]),
  blended("strawberry-banana-smoothie", "strawberry-banana-smoothie", ["سموزي فراولة وموز", "Strawberry banana smoothie"], ["الخلطة اللي الكل بيحبها، تقيلة وكريمي.", "The mix everyone loves, thick and creamy."], [pure("strawberry", 90)], [HALF_BANANA, milk(60)]),
  blended("http://attachments.qcc.com.au/products/files/SYFS05%5B71%5D.pdf", "velvet-strawberry-smoothie", ["سموزي فراولة وموز بالزبادي", "Strawberry banana yogurt smoothie"], ["صوصين فاكهة وعلبة زبادي وبس.", "Two fruit sauces and a pot of yogurt."], [pure("strawberry", 30), pure("banana", 30)], [yogurt(125)]),
  blended("peach-smoothie", "peach-smoothie", ["سموزي خوخ", "Peach smoothie"], ["سموزي خوخ ناعم بالزبادي.", "A smooth peach smoothie with yogurt."], [pure("peach", 60)], [yogurt(150)]),
  blended("coconut-banana-smoothie", "coconut-banana-smoothie", ["سموزي جوز هند وموز", "Coconut banana smoothie"], ["جوز هند وموز وأناناس وليمون.", "Coconut, banana, pineapple and lime."], [pure("coconut", 30)], [x("موزة", "1 banana"), pineJuice(30), lemon(15), x("2 معالق زبادي فانيليا", "2 spoons vanilla yogurt"), milk(120)]),
  blended("banana-berry-breeze", "blueberry-strawberry-smoothie", ["سموزي توت أزرق وفراولة", "Blueberry strawberry smoothie"], ["توت أزرق وفراولة وموز من غير لبن.", "Blueberry, strawberry and banana without milk."], [pure("blueberry", 30), pure("strawberry", 30)], [HALF_BANANA, apple(60), cranberry(60)]),
  blended("blueberry-lemonade-freeze", "frozen-blueberry-lemonade", ["ليمونادة توت أزرق مثلجة", "Frozen blueberry lemonade"], ["ليمونادة توت أزرق مضروبة بالثلج.", "Blueberry lemonade blended with ice."], [pure("blueberry", 60)], [lemonade(150)]),
  blended("frosted-coconut-limeade", "frozen-coconut-limeade", ["ليمونادة جوز هند مثلجة", "Frozen coconut limeade"], ["جوز هند وليمون مضروبين بالثلج.", "Coconut and lime blended with ice."], [pure("coconut", 60)], [lemonade(90), lemon(30)]),
  blended("strawberry-swirled-passion-fruit-smoothie", "passion-strawberry-smoothie", ["سموزي باشن فروت وفراولة", "Passion fruit strawberry smoothie"], ["باشن فروت كتير مع خطوط فراولة.", "Plenty of passion fruit with a strawberry swirl."], [pure("passion-fruit", 60), pure("strawberry", 15)], [milk(120), yogurt(15)]),
  blended(MONIN_AZ, "colada-shake", ["كولادا شيك", "Colada shake"], ["بينا كولادا وعصير موز ولبن.", "Piña colada, banana juice and milk."], [syrup("pina-colada", 30)], [ml(60, "عصير موز", "banana juice"), milk(60)]),
  blended(uk("Bubblegum"), "bubble-gum-yogurt", ["سموزي بابل جام بالزبادي", "Bubble gum yogurt smoothie"], ["بابل جام وزبادي ولون وردي.", "Bubble gum and yogurt with a pink color."], [syrup("bubble-gum", 40), syrup("pomegranate", 5)], [yogurt(125)]),
  blended(uk("Coffee"), "frozen-caramel-coffee", ["قهوة كراميل مثلجة", "Frozen caramel coffee"], ["كراميل كتير وسيرب قهوة ولبن.", "Plenty of caramel, coffee syrup and milk."], [syrup("cafe-coffee", 10), topping("caramel", 30)], [milk(90)]),
  blended(uk("Coffee"), "absolute-coffee", ["كافيه كوفي بالكاكاو", "Frozen coffee with cocoa"], ["قهوة مثلجة تقيلة برشة كاكاو.", "A strong frozen coffee with cocoa."], [syrup("cafe-coffee", 40)], [x("معلقة كاكاو", "1 spoon cocoa powder"), milk(60)]),
  blended(uk("Mojito_Mint"), "frozen-mint-mocha", ["شيك شوكولاتة بالنعناع", "Frozen mint chocolate shake"], ["موهيتو وشوكولاتة ولبن مضروبين بالثلج.", "Mojito, chocolate and milk blended with ice."], [topping("chocolate", 15), syrup("mojito", 15)], [milk(120)]),
  blended("frozen-chocolate-covered-coconut", "frozen-coconut-mocha", ["موكا مثلجة بجوز الهند", "Frozen coconut mocha"], ["شوكولاتة كتير وجوز هند وإسبريسو.", "Plenty of chocolate, coconut and espresso."], [topping("chocolate", 45), syrup("coconut", 15)], [shots(1), cream(120)]),

  // Juices and shaken drinks
  shaken("berry-apple-juice", "strawberry-apple-juice", ["عصير فراولة وتفاح", "Strawberry apple juice"], ["فراولة بيور وعصير تفاح وليمون.", "Strawberry pure sauce, apple juice and lemon."], [pure("strawberry", 30)], [apple(150), lemon(30)]),
  shaken("black-cherry-breeze", "cherry-pineapple-juice", ["عصير كريز وأناناس", "Cherry pineapple juice"], ["كريز وأناناس وكرانبيري.", "Cherry, pineapple and cranberry."], [pure("cherry", 30)], [pineJuice(60), cranberry(60)]),
  shaken("summer-bug-juice", "kiwi-apple-juice", ["عصير كيوي وتفاح", "Kiwi apple juice"], ["كيوي وعصير تفاح وشوية صودا.", "Kiwi, apple juice and a splash of soda."], [pure("kiwi", 30)], [apple(120), soda(30)]),
  shaken("berry-melon-mocktail", "strawberry-cranberry-lemonade", ["موكتيل فراولة وبطيخ وكرانبيري", "Strawberry watermelon cranberry mocktail"], ["فراولة ولمسة بطيخ وكرانبيري وليمونادة.", "Strawberry, a touch of watermelon, cranberry and lemonade."], [pure("strawberry", 15), pure("watermelon", 5)], [cranberry(90), lemonade(90)]),
  shaken(uk("Pina_Colada"), "acapulco", ["موكتيل أكابولكو", "Acapulco mocktail"], ["بينا كولادا ورمان وعصير أناناس.", "Piña colada, pomegranate and pineapple juice."], [syrup("pina-colada", 10), syrup("pomegranate", 10)], [pineJuice(120)]),
  shaken("mok-tiki", "coconut-pistachio-tiki", ["موكتيل جوز هند وفستق", "Coconut pistachio mocktail"], ["جوز هند وفستق وليمون وأناناس.", "Coconut, pistachio, lime and pineapple."], [syrup("coconut", 15), syrup("pistachio", 15)], [lemon(30), pineJuice(90)]),
  shaken(uk("Blue_Curacao"), "blue-star", ["موكتيل النجمة الزرقا", "Blue star mocktail"], ["بلو كوراساو وجوز هند وأناناس ولبن.", "Blue Curaçao, coconut, pineapple and milk."], [syrup("blue-curacao", 20), syrup("coconut", 20)], [pineJuice(90), milk(40)]),
  shaken(uk("Pure_Sugar_Cane"), "sugar-cane-cranberry", ["موكتيل قصب وكرانبيري", "Sugar cane cranberry mocktail"], ["قصب وكرانبيري وجريب فروت.", "Sugar cane, cranberry and grapefruit."], [syrup("sugar-cane", 20)], [cranberry(80), ml(30, "عصير جريب فروت", "grapefruit juice")]),
  // Bar "sour mix" is ready to pour and ours is a syrup, so these two take half the 60 ml of their sources.
  shaken("strawberry-peach-mocktini", "strawberry-peach-sour", ["ساور فراولة وخوخ", "Strawberry peach sour"], ["فراولة وخوخ وسويت آند ساور.", "Strawberry, peach and sweet and sour."], [syrup("sweet-and-sour", 30), syrup("strawberry", 15), syrup("peach", 15)], [lemon(7.5)]),
  cold("tonic-and-lime", "lemon-sour-tonic", ["تونيك ساور بالليمون", "Sour lemon tonic"], ["سويت آند ساور وليمون على تونيك.", "Sweet and sour and lemon over tonic."], [syrup("sweet-and-sour", 30), syrup("lemon", 7.5)], [tonic(90)]),
  shaken("http://attachments.qcc.com.au/products/files/SYFS05%5B71%5D.pdf", "strawberry-virgin-margarita", ["مارجريتا فراولة", "Strawberry virgin margarita"], ["فراولة وليمون كتير ولمسة تريبل سك، للي بيحب الحامض.", "Strawberry, plenty of lime and a touch of triple sec, for lovers of sour."], [pure("strawberry", 40), syrup("triple-sec", 10)], [lemon(60)]),
  shaken(uk("Bubblegum"), "mango-gum", ["بابل جام ومانجو", "Mango bubble gum milk"], ["بابل جام وعصير مانجو ولبن.", "Bubble gum, mango juice and milk."], [syrup("bubble-gum", 40)], [ml(60, "عصير مانجو", "mango juice"), milk(60)]),
  shaken(uk("Bubblegum"), "strawberry-gum", ["بابل جام وفراولة", "Strawberry bubble gum milk"], ["بابل جام وفراولة ولبن ساقع.", "Bubble gum, strawberry and cold milk."], [syrup("bubble-gum", 25), syrup("strawberry", 10)], [milk(120), ml(40, "عصير فراولة", "strawberry juice")]),
  cold(uk("Pina_Colada"), "bubbly-milk", ["بينا كولادا وبابل جام", "Piña colada bubble gum milk"], ["بينا كولادا وبابل جام ولبن وصودا.", "Piña colada, bubble gum, milk and soda."], [syrup("pina-colada", 20), syrup("bubble-gum", 10)], [milk(60), soda(100)]),
  cold("https://www.food.com/recipe/rhode-island-coffee-milk-214564", "coffee-milk", ["لبن بالقهوة", "Coffee milk"], ["لبن ساقع وسيرب قهوة، من غير مكنة.", "Cold milk and coffee syrup, no machine needed."], [syrup("cafe-coffee", 30)], [milk(240)]),
  cold("salted-caramel-chocolate-milk", "caramel-chocolate-milk", ["لبن شوكولاتة وكراميل", "Caramel chocolate milk"], ["شوكولاتة وكراميل ولبن ساقع.", "Chocolate, caramel and cold milk."], [topping("chocolate", 22.5), topping("caramel", 22.5)], [milk(270)]),
  cold("coco-bananas-milk", "banana-chocolate-milk", ["لبن شوكولاتة وموز", "Banana chocolate milk"], ["شوكولاتة وموز ولبن ساقع.", "Chocolate, banana and cold milk."], [topping("chocolate", 22.5), syrup("banana", 15)], [milk(360)]),
  cold(uk("Chocolate"), "coconut-chocolate-milk", ["لبن شوكولاتة وجوز هند", "Coconut chocolate milk"], ["شوكولاتة ولمسة جوز هند.", "Chocolate with a touch of coconut."], [syrup("chocolate", 20), syrup("coconut", 5)], [milk(150)]),
  cold("hazelnut-cookie-milk", "hazelnut-biscuit-milk", ["لبن بندق وبسكويت", "Hazelnut biscuit milk"], ["بندق وبسكويت بالقرفة ولبن.", "Hazelnut, cinnamon biscuit and milk."], [syrup("hazelnut", 15), topping("cinnamon-biscuit", 15)], [milk(180)]),

  // Milkshakes
  // The source adds a dash of mint, left out here.
  milkshake("strawberry-garden-milkshake", "strawberry-milkshake", ["ميلك شيك فراولة", "Strawberry milkshake"], ["ميلك شيك فراولة كريمي في دقايق.", "A creamy strawberry milkshake in minutes."], [pure("strawberry", 45)], [scoops(4), milk(60)]),
  milkshake(uk("Chocolate"), "chocolate-milkshake", ["ميلك شيك شوكولاتة", "Chocolate milkshake"], ["شوكولاتة غنية وآيس كريم فانيليا.", "Rich chocolate with vanilla ice cream."], [syrup("chocolate", 40)], [milk(60), scoops(1)]),
  milkshake("smarties-shake", "rich-chocolate-milkshake", ["ميلك شيك شوكولاتة دوبل", "Double chocolate milkshake"], ["ميلك شيك تقيل بصوص الشوكولاتة.", "A thick milkshake with chocolate sauce."], [topping("chocolate", 45)], [milk(60), scoops(4)]),
  milkshake("cookie-butter-shake", "cinnamon-biscuit-milkshake", ["ميلك شيك بسكويت بالقرفة", "Cinnamon biscuit milkshake"], ["ميلك شيك تقيل بطعم البسكويت والقرفة.", "A thick milkshake with biscuit and cinnamon."], [topping("cinnamon-biscuit", 45)], [scoops(3), milk(90)]),
  milkshake("sea-salt-caramel-cookie-milkshake", "cinnamon-biscuit-caramel-milkshake", ["ميلك شيك بسكويت وكراميل", "Biscuit caramel milkshake"], ["بسكويت بالقرفة وكراميل.", "Cinnamon biscuit and caramel."], [topping("cinnamon-biscuit", 30), topping("caramel", 15)], [milk(60), scoops(4)]),
  milkshake("muddy-gingerbread-man", "chocolate-cinnamon-biscuit-milkshake", ["ميلك شيك شوكولاتة وبسكويت", "Chocolate biscuit milkshake"], ["شوكولاتة غامقة وبسكويت بالقرفة.", "Dark chocolate and cinnamon biscuit."], [topping("chocolate", 30), topping("cinnamon-biscuit", 15)], [scoops(3), milk(30)]),
  milkshake("caramel-corn-milkshake", "caramel-milkshake", ["ميلك شيك كراميل", "Caramel milkshake"], ["كراميل وفانيليا بخطوط صوص على الجوانب.", "Caramel and vanilla with lines of sauce."], [syrup("caramel", 45), drizzle("caramel")], [scoops(4), milk(60)]),
  milkshake("hazelnut-caramel-shake", "hazelnut-caramel-milkshake", ["ميلك شيك بندق وكراميل", "Hazelnut caramel milkshake"], ["بندق محمص وصوص كراميل.", "Roasted hazelnut and caramel sauce."], [syrup("hazelnut", 30), topping("caramel", 30)], [scoops(3)]),
  milkshake("white-chocolate-hazelnut-shake", "white-chocolate-hazelnut-milkshake", ["ميلك شيك بندق وشوكولاتة بيضاء", "White chocolate hazelnut milkshake"], ["شوكولاتة بيضاء وبندق.", "White chocolate and hazelnut."], [topping("white-chocolate", 30), syrup("hazelnut", 15)], [scoops(3), milk(60)]),
  milkshake("strawberry-shortcake-parfait-shake", "strawberry-shortcake-milkshake", ["ميلك شيك فراولة وشوكولاتة بيضاء", "Strawberry white chocolate milkshake"], ["طعم تورتة الفراولة بالكريمة.", "The taste of strawberry shortcake."], [pure("strawberry", 30), topping("white-chocolate", 30)], [scoops(3), milk(60)]),
  milkshake("white-chocolate-raspberry-shake", "raspberry-white-chocolate-milkshake", ["ميلك شيك شوكولاتة بيضاء وتوت أحمر", "White chocolate raspberry milkshake"], ["توت أحمر بيور وشوكولاتة بيضاء.", "Raspberry pure sauce and white chocolate."], [topping("white-chocolate", 15), pure("raspberry", 30)], [milk(60), scoops(4)]),
  milkshake("snowball-milkshake", "coconut-white-chocolate-milkshake", ["ميلك شيك جوز هند وشوكولاتة بيضاء", "Coconut white chocolate milkshake"], ["جوز هند وشوكولاتة بيضاء بقوام ناعم.", "Coconut and white chocolate, soft and smooth."], [topping("white-chocolate", 30), syrup("coconut", 15)], [milk(60), scoops(3)]),
  milkshake("white-chocolate-lemon-crisp-shake", "white-chocolate-lemon-milkshake", ["ميلك شيك شوكولاتة بيضاء وليمون", "White chocolate lemon milkshake"], ["حلو وحامض زي تارت الليمون.", "Sweet and tangy, like a lemon tart."], [topping("white-chocolate", 30), syrup("lemon", 15)], [scoops(4), milk(60)]),
  milkshake("wonderland", "blue-white-chocolate-milkshake", ["ميلك شيك أزرق بالشوكولاتة البيضاء", "Blue white chocolate milkshake"], ["شوكولاتة بيضاء ولون أزرق سماوي.", "White chocolate in a sky blue color."], [topping("white-chocolate", 45), syrup("blue-curacao", 15)], [scoops(3), milk(90)]),
  milkshake("curacao-island-shake", "blue-vanilla-milkshake", ["ميلك شيك بلو كوراساو وفانيليا", "Blue Curaçao vanilla milkshake"], ["ميلك شيك أزرق بطعم الفانيليا.", "A blue milkshake with vanilla."], [syrup("blue-curacao", 30), syrup("vanilla", 15)], [scoops(4), milk(60)]),
  milkshake("shark-bait-shake", "blue-coconut-milkshake", ["ميلك شيك أزرق بجوز الهند", "Blue coconut milkshake"], ["جوز هند وبلو كوراساو.", "Coconut and blue Curaçao."], [syrup("coconut", 30), syrup("blue-curacao", 15)], [milk(60), scoops(4)]),
  milkshake("french-vanilla-milkshake", "vanilla-milkshake", ["ميلك شيك فانيليا", "Vanilla milkshake"], ["بسيط وكريمي ومحبوب من الكل.", "Simple, creamy and loved by everyone."], [syrup("vanilla", 60)], [scoops(3), ICE_CUP]),
  milkshake("bruleed-banana-milkshake", "banana-caramel-milkshake", ["ميلك شيك موز وكراميل", "Banana caramel milkshake"], ["موز وكراميل في ميلك شيك تقيل.", "Banana and caramel in a thick milkshake."], [topping("caramel", 30), pure("banana", 15)], [scoops(4), milk(60), HALF_BANANA]),
  milkshake("banana-split-shake", "banana-marshmallow-milkshake", ["ميلك شيك موز ومارشميلو", "Banana marshmallow milkshake"], ["موز ومارشميلو محمص.", "Banana and toasted marshmallow."], [syrup("toasted-marshmallow", 22.5), pure("banana", 15)], [milk(90), scoops(4)]),
  milkshake("blueberry-cheesecake-shake", "blueberry-cheesecake-milkshake", ["ميلك شيك تشيز كيك بالتوت الأزرق", "Blueberry cheesecake milkshake"], ["تشيز كيك وتوت أزرق في كوباية.", "Cheesecake and blueberry in a glass."], [pure("blueberry", 45)], [milk(60), scoops(4), ml(60, "تشيز كيك مفتت", "crumbled cheesecake")]),
  milkshake("pome-blue-milkshake", "blueberry-pomegranate-milkshake", ["ميلك شيك توت أزرق ورمان", "Blueberry pomegranate milkshake"], ["توت أزرق بيور ولمسة رمان.", "Blueberry pure sauce and a touch of pomegranate."], [pure("blueberry", 30), syrup("pomegranate", 15)], [scoops(4)]),
  milkshake("blueberry-almond-milkshake", "blueberry-almond-milkshake", ["ميلك شيك لوز وتوت أزرق", "Almond blueberry milkshake"], ["لوز وتوت أزرق.", "Almond and blueberry."], [syrup("almond", 30), pure("blueberry", 15)], [scoops(4), milk(60)]),
  milkshake("strawberry-almond-milkshake", "strawberry-almond-milkshake", ["ميلك شيك فراولة ولوز", "Strawberry almond milkshake"], ["فراولة ولوز ولبن لوز.", "Strawberry, almond and almond milk."], [pure("strawberry", 30), syrup("almond", 15)], [scoops(4), ml(60, "لبن لوز", "almond milk")]),
  milkshake("amaretto-chocolate-shake", "almond-chocolate-milkshake", ["ميلك شيك لوز وشوكولاتة", "Almond chocolate milkshake"], ["لوز وصوص شوكولاتة.", "Almond and chocolate sauce."], [syrup("almond", 30), topping("chocolate", 15)], [scoops(4), milk(60)]),
  milkshake("wild-blackberry-parfait-shake", "blackberry-milkshake", ["ميلك شيك توت أسود", "Blackberry milkshake"], ["توت أسود وآيس كريم فانيليا.", "Blackberry and vanilla ice cream."], [syrup("blackberry", 45)], [scoops(3), milk(60)]),
  milkshake("moose-tracks-milkshake", "chocolate-blackberry-milkshake", ["ميلك شيك شوكولاتة وتوت أسود", "Chocolate blackberry milkshake"], ["شوكولاتة غامقة وتوت أسود.", "Dark chocolate and blackberry."], [topping("chocolate", 30), syrup("blackberry", 15)], [milk(60), scoops(4)]),
  milkshake("pineapple-upside-down-shake", "cherry-pineapple-milkshake", ["ميلك شيك كريز وأناناس", "Cherry pineapple milkshake"], ["كريز وعصير أناناس وآيس كريم.", "Cherry, pineapple juice and ice cream."], [pure("cherry", 45)], [pineJuice(60), scoops(4)]),
  milkshake("black-cherry-lime-milkshake", "cherry-lemon-milkshake", ["ميلك شيك كريز وليمون", "Cherry lemon milkshake"], ["كريز بلسعة ليمون.", "Cherry with a lemon kick."], [pure("cherry", 45), syrup("lemon", 7.5)], [scoops(3), milk(90)]),
  milkshake("sundae-funday-shake", "cherry-banana-milkshake", ["ميلك شيك كريز وموز", "Cherry banana milkshake"], ["كريز وموز على طريقة الصنداي.", "Cherry and banana, sundae style."], [syrup("cherry", 30), pure("banana", 15)], [scoops(3), milk(60)]),
  milkshake("pomegranate-cherry-milkshake", "pomegranate-cherry-milkshake", ["ميلك شيك رمان وكريز", "Pomegranate cherry milkshake"], ["أحمر غني بحموضة خفيفة.", "Rich red with a light tang."], [syrup("pomegranate", 22.5), syrup("cherry", 22.5)], [milk(120), scoops(3)]),
  milkshake("jeweled-chocolate-milkshake", "chocolate-pomegranate-milkshake", ["ميلك شيك شوكولاتة ورمان", "Chocolate pomegranate milkshake"], ["رمان وشوكولاتة غامقة.", "Pomegranate and dark chocolate."], [syrup("pomegranate", 30), topping("chocolate", 30)], [scoops(3), milk(60)]),
  milkshake("coco-mocha-milkshake", "coconut-chocolate-milkshake", ["ميلك شيك جوز هند وشوكولاتة", "Coconut chocolate milkshake"], ["جوز هند مع آيس كريم شوكولاتة.", "Coconut with chocolate ice cream."], [syrup("coconut", 45)], [milk(60), x("4 بولات آيس كريم شوكولاتة", "4 scoops chocolate ice cream")]),
  milkshake("coconut-berry-milkshake", "coconut-strawberry-milkshake", ["ميلك شيك جوز هند وفراولة", "Coconut strawberry milkshake"], ["جوز هند مع آيس كريم فراولة.", "Coconut with strawberry ice cream."], [syrup("coconut", 45)], [milk(60), x("4 بولات آيس كريم فراولة", "4 scoops strawberry ice cream")]),
  milkshake("peach-a-colada-milkshake", "peach-coconut-milkshake", ["ميلك شيك خوخ وجوز هند", "Peach coconut milkshake"], ["خوخ وجوز هند بقوام كريمي.", "Peach and coconut, creamy and soft."], [syrup("peach", 30), pure("coconut", 15)], [scoops(4), milk(60)]),
  milkshake("southern-hospitality-shake", "peach-milkshake", ["ميلك شيك خوخ", "Peach milkshake"], ["خوخ بيور وآيس كريم.", "Peach pure sauce and ice cream."], [pure("peach", 30)], [scoops(4), milk(60)]),
  milkshake("peaches-passion-and-cream", "peach-passion-milkshake", ["ميلك شيك باشن فروت وخوخ", "Passion fruit peach milkshake"], ["باشن فروت حامض وخوخ حلو.", "Tangy passion fruit and sweet peach."], [pure("passion-fruit", 30), pure("peach", 15)], [scoops(4), milk(60)]),
  milkshake("passion-harvey-milkshake", "passion-vanilla-milkshake", ["ميلك شيك باشن فروت وفانيليا", "Passion fruit vanilla milkshake"], ["باشن فروت وفانيليا.", "Passion fruit and vanilla."], [syrup("passion-fruit", 22.5), syrup("vanilla", 15)], [scoops(4), milk(60)]),
  milkshake("wild-at-heart-milkshake", "strawberry-passion-milkshake", ["ميلك شيك فراولة وباشن فروت", "Strawberry passion fruit milkshake"], ["فراولة وباشن فروت.", "Strawberry and passion fruit."], [syrup("strawberry", 22.5), syrup("passion-fruit", 22.5)], [milk(120), scoops(3)]),
  milkshake("red-passion-mocha-milkshake", "passion-white-chocolate-milkshake", ["ميلك شيك باشن فروت وشوكولاتة بيضاء", "Passion fruit white chocolate milkshake"], ["حموضة استوائية مع شوكولاتة بيضاء.", "Tropical tang with white chocolate."], [syrup("passion-fruit", 45), topping("white-chocolate", 45)], [scoops(3), milk(60)]),
  milkshake("pineapple-passion-shake", "passion-pineapple-milkshake", ["ميلك شيك باشن فروت وأناناس", "Passion fruit pineapple milkshake"], ["باشن فروت وأناناس.", "Passion fruit and pineapple."], [syrup("passion-fruit", 30), pure("pineapple", 15)], [milk(60), scoops(4)]),
  milkshake("salted-chocolate-pineapple-shake", "pineapple-chocolate-milkshake", ["ميلك شيك أناناس وشوكولاتة", "Pineapple chocolate milkshake"], ["أناناس مغموس في شوكولاتة.", "Pineapple dipped in chocolate."], [syrup("pineapple", 45), topping("chocolate", 15)], [scoops(4), milk(60)]),
  milkshake("salted-toffee-pineapple-shake", "pineapple-caramel-milkshake", ["ميلك شيك أناناس وكراميل", "Pineapple caramel milkshake"], ["زي تورتة الأناناس بالكراميل.", "Like a caramel pineapple cake."], [syrup("pineapple", 15), topping("caramel", 22.5)], [milk(90), scoops(2)]),
  milkshake("tropical-milkshake", "mango-pineapple-milkshake", ["ميلك شيك مانجو وأناناس", "Mango pineapple milkshake"], ["مانجو بيور وعصير أناناس.", "Mango pure sauce and pineapple juice."], [pure("mango", 30)], [scoops(3), pineJuice(60)]),
  milkshake("frooty-tooty-shake", "raspberry-mango-milkshake", ["ميلك شيك توت أحمر ومانجو", "Raspberry mango milkshake"], ["توت أحمر ومانجو.", "Raspberry and mango."], [syrup("raspberry", 30), syrup("mango", 22.5)], [scoops(4)]),
  milkshake(MONIN_AZ, "raspberry-milkshake", ["ميلك شيك توت أحمر", "Raspberry milkshake"], ["توت أحمر ولبن وآيس كريم.", "Raspberry, milk and ice cream."], [syrup("raspberry", 40)], [milk(120), scoops(2)]),
  milkshake("berry-yummy-shake", "kiwi-strawberry-milkshake", ["ميلك شيك كيوي وفراولة", "Kiwi strawberry milkshake"], ["كيوي مع آيس كريم فراولة.", "Kiwi with strawberry ice cream."], [pure("kiwi", 45)], [x("4 بولات آيس كريم فراولة", "4 scoops strawberry ice cream"), milk(90)]),
  milkshake("granny-smith-apple-milkshake", "green-apple-milkshake", ["ميلك شيك تفاح أخضر", "Green apple milkshake"], ["تفاح أخضر وفانيليا، طعم جديد.", "Green apple and vanilla: something new."], [pure("green-apple", 45)], [milk(60), scoops(4)]),
  milkshake("sticky-toffee-apple-shake", "caramel-apple-milkshake", ["ميلك شيك كراميل وتفاح أخضر", "Caramel apple milkshake"], ["التفاح بالكراميل في كوباية.", "Caramel apple in a glass."], [topping("caramel", 45), pure("green-apple", 30)], [scoops(3), milk(60)]),
  milkshake("watermelon-raspberry-milkshake", "watermelon-raspberry-milkshake", ["ميلك شيك بطيخ وتوت أحمر", "Watermelon raspberry milkshake"], ["بطيخ بيور وتوت أحمر.", "Watermelon pure sauce and raspberry."], [pure("watermelon", 45), pure("raspberry", 15)], [scoops(4), milk(60)]),
  milkshake(MONIN_AZ, "watermelon-milkshake", ["ميلك شيك بطيخ", "Watermelon milkshake"], ["بطيخ ولبن وآيس كريم.", "Watermelon, milk and ice cream."], [syrup("watermelon", 30)], [scoops(1), milk(80)]),
  milkshake("get-your-shamrock-shake-on", "green-mint-milkshake", ["ميلك شيك نعناع أخضر", "Green mint milkshake"], ["نعناع أخضر وفانيليا.", "Green mint and vanilla."], [syrup("green-mint", 45)], [milk(60), scoops(4)]),
  milkshake("green-mint-parfait-shake", "green-mint-chocolate-milkshake", ["ميلك شيك نعناع وشوكولاتة", "Mint chocolate milkshake"], ["نعناع أخضر بخطوط شوكولاتة.", "Green mint with lines of chocolate."], [syrup("green-mint", 37.5), topping("chocolate", 15)], [scoops(4), milk(60)]),
  milkshake("the-grinch-stole-my-milkshake", "green-mint-marshmallow-milkshake", ["ميلك شيك نعناع ومارشميلو", "Mint marshmallow milkshake"], ["نعناع أخضر ومارشميلو محمص.", "Green mint and toasted marshmallow."], [syrup("green-mint", 30), syrup("toasted-marshmallow", 15)], [milk(150), scoops(3)]),
  milkshake("peppermint-shake", "white-mint-milkshake", ["ميلك شيك نعناع أبيض", "White mint milkshake"], ["نعناع أبيض ساقع وفانيليا.", "Cool white mint and vanilla."], [syrup("white-mint", 45)], [scoops(3), milk(120)]),
  milkshake("chocolate-peppermint-shake", "white-mint-chocolate-milkshake", ["ميلك شيك نعناع أبيض وشوكولاتة", "White mint chocolate milkshake"], ["نعناع أبيض مع آيس كريم شوكولاتة.", "White mint with chocolate ice cream."], [syrup("white-mint", 45)], [x("4 بولات آيس كريم شوكولاتة", "4 scoops chocolate ice cream"), milk(60)]),
  milkshake("peppermint-fluff-milkshake", "white-mint-marshmallow-milkshake", ["ميلك شيك نعناع أبيض ومارشميلو", "White mint marshmallow milkshake"], ["نعناع أبيض ولمسة مارشميلو.", "White mint and a touch of marshmallow."], [syrup("white-mint", 45), syrup("toasted-marshmallow", 15)], [milk(120), scoops(3)]),
  milkshake("strawberry-marshmallow-milkshake", "strawberry-marshmallow-milkshake", ["ميلك شيك فراولة ومارشميلو", "Strawberry marshmallow milkshake"], ["فراولة ومارشميلو محمص.", "Strawberry and toasted marshmallow."], [pure("strawberry", 22.5), syrup("toasted-marshmallow", 22.5)], [milk(120), scoops(3)]),
  milkshake("winter-rainbow", "marshmallow-coconut-milkshake", ["ميلك شيك مارشميلو وجوز هند", "Marshmallow coconut milkshake"], ["مارشميلو ولمسة جوز هند.", "Marshmallow and a touch of coconut."], [syrup("toasted-marshmallow", 30), syrup("coconut", 7.5)], [scoops(4), milk(60)]),
  milkshake("gourmet-smore-milkshake", "chocolate-marshmallow-milkshake", ["ميلك شيك شوكولاتة ومارشميلو", "Chocolate marshmallow milkshake"], ["شوكولاتة ومارشميلو محمص.", "Chocolate and toasted marshmallow."], [topping("chocolate", 30), syrup("toasted-marshmallow", 30)], [scoops(3), ICE_CUP]),
  milkshake("pistachio-strawberry-milkshake", "strawberry-pistachio-milkshake", ["ميلك شيك فراولة وفستق", "Strawberry pistachio milkshake"], ["فراولة ولمسة فستق.", "Strawberry and a touch of pistachio."], [syrup("strawberry", 30), syrup("pistachio", 15)], [milk(60), scoops(4)]),
  milkshake("toasted-pistachio-shake", "marshmallow-pistachio-milkshake", ["ميلك شيك مارشميلو وفستق", "Marshmallow pistachio milkshake"], ["فستق ومارشميلو محمص.", "Pistachio and toasted marshmallow."], [syrup("toasted-marshmallow", 22.5), syrup("pistachio", 22.5)], [milk(60), scoops(4)]),
  milkshake(uk("Coffee"), "coffee-milkshake", ["ميلك شيك قهوة", "Coffee milkshake"], ["لعشاق القهوة اللي عايزينها ساقعة وحلوة.", "For coffee lovers who want it cold and sweet."], [syrup("cafe-coffee", 40)], [milk(120), scoops(1)]),
  milkshake(uk("Coffee"), "coffee-blackberry-milkshake", ["ميلك شيك قهوة وتوت أسود", "Coffee blackberry milkshake"], ["قهوة وتوت أسود وكريمة.", "Coffee, blackberry and cream."], [syrup("cafe-coffee", 20), syrup("blackberry", 20)], [milk(120), scoops(1)]),

  // Frappés
  frappeDrink(SIMPLY, "chocolate-frappe", ["فرابيه شوكولاتة", "Chocolate frappé"], ["فرابيه شوكولاتة تقيل بتوبينج على الوش.", "A thick chocolate frappé with topping."], [frappe("chocolate"), drizzle("chocolate")], ["زيّن بكريمة مخفوقة وتوبينج الشوكولاتة.", "Finish with whipped cream and chocolate topping."]),
  frappeDrink(SIMPLY, "caramel-frappe", ["فرابيه كراميل", "Caramel frappé"], ["فرابيه كريمي بالكراميل.", "A creamy caramel frappé."], [frappe("vanilla"), syrup("caramel", 15), drizzle("caramel")], ["زيّن بكريمة مخفوقة وتوبينج الكراميل.", "Finish with whipped cream and caramel topping."]),
  frappeDrink(SIMPLY, "vanilla-cinnamon-biscuit-frappe", ["فرابيه بسكويت بالقرفة", "Cinnamon biscuit frappé"], ["فانيليا ناعمة مع طعم البسكويت.", "Smooth vanilla with a biscuit taste."], [frappe("vanilla"), topping("cinnamon-biscuit", 15), drizzle("caramel")], ["زيّن بكريمة مخفوقة وتوبينج الكراميل.", "Finish with whipped cream and caramel topping."]),
  frappeDrink(SIMPLY, "strawberry-vanilla-frappe", ["فرابيه فراولة وفانيليا", "Strawberry vanilla frappé"], ["فرابيه وردي بطعم الفراولة والفانيليا.", "A pink frappé with strawberry and vanilla."], [frappe("vanilla"), syrup("strawberry", 15), drizzle("strawberry")], ["زيّن بكريمة مخفوقة وتوبينج الفراولة.", "Finish with whipped cream and strawberry topping."]),
  frappeDrink(SIMPLY, "white-chocolate-hazelnut-frappe", ["فرابيه بندق وشوكولاتة بيضاء", "White chocolate hazelnut frappé"], ["فانيليا وبندق بخطوط شوكولاتة بيضاء.", "Vanilla and hazelnut with lines of white chocolate."], [frappe("vanilla"), syrup("hazelnut", 15), drizzle("white-chocolate")], ["زيّن بكريمة مخفوقة وتوبينج الشوكولاتة البيضاء.", "Finish with whipped cream and white chocolate topping."]),
  frappeDrink(SIMPLY_WINTER, "pistachio-chocolate-frappe", ["فرابيه شوكولاتة وفستق", "Chocolate pistachio frappé"], ["شوكولاتة وفستق مضروبين بالثلج.", "Chocolate and pistachio blended with ice."], [frappe("chocolate"), syrup("pistachio", 15)], undefined, [], 120),
  frappeDrink(SIMPLY_WINTER, "black-forest-frappe", ["فرابيه بلاك فورست", "Black forest frappé"], ["شوكولاتة وكريز زي التورتة.", "Chocolate and cherry, like the cake."], [frappe("chocolate"), syrup("cherry", 15)], undefined, [], 120),
  frappeDrink(SIMPLY_WINTER, "almond-mocha-frappe", ["فرابيه موكا ولوز", "Almond mocha frappé"], ["شوكولاتة وإسبريسو ولمسة لوز.", "Chocolate, espresso and a touch of almond."], [frappe("chocolate"), syrup("almond", 7.5)], undefined, [shots(1)], 120),
  // Coffee mix with the milk, ice and 15 ml of syrup that the source gives for its other mixes; the flavors are those of the lattes above.
  frappeDrink(SIMPLY, "coffee-caramel-frappe", ["فرابيه قهوة بالكراميل", "Coffee caramel frappé"], ["قهوة ساقعة كريمي بخطوط كراميل.", "Cold creamy coffee with lines of caramel."], [frappe("coffee"), syrup("caramel", 15), drizzle("caramel")], ["زيّن بكريمة مخفوقة وتوبينج الكراميل.", "Finish with whipped cream and caramel topping."]),
  frappeDrink(SIMPLY, "coffee-hazelnut-frappe", ["فرابيه قهوة وبندق", "Coffee hazelnut frappé"], ["قهوة وبندق في فرابيه كريمي.", "Coffee and hazelnut in a creamy frappé."], [frappe("coffee"), syrup("hazelnut", 15)]),
  frappeDrink(SIMPLY, "coffee-vanilla-frappe", ["فرابيه قهوة وفانيليا", "Coffee vanilla frappé"], ["قهوة ساقعة بنعومة الفانيليا.", "Cold coffee softened with vanilla."], [frappe("coffee"), syrup("vanilla", 15)]),
  frappeDrink(SIMPLY, "coffee-mocha-frappe", ["فرابيه موكا", "Mocha frappé"], ["قهوة وشوكولاتة مضروبين بالثلج.", "Coffee and chocolate blended with ice."], [frappe("coffee"), syrup("chocolate", 15), drizzle("chocolate")], ["زيّن بكريمة مخفوقة وتوبينج الشوكولاتة.", "Finish with whipped cream and chocolate topping."]),

  // Desserts
  affogato("italian-affogato", "chocolate-affogato", ["أفوجاتو شوكولاتة", "Chocolate affogato"], ["آيس كريم وإسبريسو سخن وشوكولاتة.", "Ice cream, hot espresso and chocolate."], syrup("chocolate", 30)),
  affogato("toasted-coconut-affogato", "coconut-affogato", ["أفوجاتو جوز هند", "Coconut affogato"], ["آيس كريم وإسبريسو وجوز هند.", "Ice cream, espresso and coconut."], syrup("coconut", 30)),
  // The source gives 2 tablespoons of any flavor to a cup of yogurt.
  parfait("strawberry-parfait", ["بارفيه فراولة", "Strawberry parfait"], ["طبقات زبادي بصوص فراولة وفاكهة أو جرانولا.", "Layers of yogurt with strawberry sauce and fruit or granola."], pure("strawberry", 30)),
  parfait("blueberry-parfait", ["بارفيه توت أزرق", "Blueberry parfait"], ["طبقات زبادي بصوص توت أزرق وفاكهة أو جرانولا.", "Layers of yogurt with blueberry sauce and fruit or granola."], pure("blueberry", 30)),
  parfait("mango-parfait", ["بارفيه مانجو", "Mango parfait"], ["طبقات زبادي بصوص مانجو وفاكهة أو جرانولا.", "Layers of yogurt with mango sauce and fruit or granola."], pure("mango", 30)),
  parfait("peach-parfait", ["بارفيه خوخ", "Peach parfait"], ["طبقات زبادي بصوص خوخ وفاكهة أو جرانولا.", "Layers of yogurt with peach sauce and fruit or granola."], pure("peach", 30)),
  parfait("cherry-parfait", ["بارفيه كريز", "Cherry parfait"], ["طبقات زبادي بصوص كريز وفاكهة أو جرانولا.", "Layers of yogurt with cherry sauce and fruit or granola."], pure("cherry", 30)),
  parfait("passion-fruit-parfait", ["بارفيه باشن فروت", "Passion fruit parfait"], ["طبقات زبادي بصوص باشن فروت وفاكهة أو جرانولا.", "Layers of yogurt with passion fruit sauce and fruit or granola."], pure("passion-fruit", 30)),
  icedCoffee("butterscotch-iced-latte", "butterscotch-iced-latte", ["آيس لاتيه باترسكوتش", "Butterscotch iced latte"], ["لاتيه ساقع بطعم الزبدة والكراميل.", "A cold latte with a buttery caramel taste."], [syrup("butterscotch", 30)], [shots(2), milk(180)]),
  hotCoffee("butterscotch-cookie-latte", "butterscotch-biscuit-latte", ["لاتيه بسكويت وباترسكوتش", "Butterscotch biscuit latte"], ["بسكويت بالقرفة ولمسة باترسكوتش.", "Cinnamon biscuit with a touch of butterscotch."], [topping("cinnamon-biscuit", 22.5), syrup("butterscotch", 7.5)], [shots(2), steamed(180)]),
  hotCoffee("butterscotch-cappuccino", "butterscotch-cappuccino", ["كابتشينو باترسكوتش", "Butterscotch cappuccino"], ["كابتشينو برغوة تقيلة وطعم دافي.", "A foamy cappuccino with a warm taste."], [syrup("butterscotch", 22.5)], [shots(2), steamed(150)]),
  cold("blue-cotton-candy-lemonade", "cotton-candy-lemonade", ["ليمونادة غزل البنات", "Cotton candy lemonade"], ["ليمونادة زرقا بطعم غزل البنات.", "A blue lemonade that tastes of cotton candy."], [syrup("blue-cotton-candy", 22.5)], [lemonade(210)]),
  cold("circus-soda", "cotton-candy-soda", ["صودا غزل البنات", "Cotton candy soda"], ["صودا زرقا بسيطة بيحبها الكل.", "A simple blue soda for everyone."], [syrup("blue-cotton-candy", 30)], [soda(180)]),
  cold("freestyle-quencher", "cotton-candy-pineapple-soda", ["صودا غزل البنات وأناناس", "Cotton candy pineapple soda"], ["غزل البنات وأناناس وليمونادة.", "Cotton candy, pineapple and lemonade."], [syrup("blue-cotton-candy", 30)], [pineJuice(60), lemonade(60), soda(60)]),
  milkshake("strawberry-cotton-candy-shake", "strawberry-cotton-candy-milkshake", ["ميلك شيك فراولة وغزل البنات", "Strawberry cotton candy milkshake"], ["فراولة وغزل البنات وآيس كريم.", "Strawberry, cotton candy and ice cream."], [syrup("blue-cotton-candy", 22.5), pure("strawberry", 22.5)], [milk(60), scoops(4)]),

  // Cinnamon, popcorn and chocolate cookies
  hotCoffee("cinnamon-cappuccino", "cinnamon-cappuccino", ["كابتشينو قرفة", "Cinnamon cappuccino"], ["كابتشينو صغير ودافي بطعم القرفة.", "A small, warm cappuccino with cinnamon."], [syrup("cinnamon", 15)], [shots(1), steamed(60)]),
  hotCoffee("cinnamon-roll-latte", "cinnamon-vanilla-latte", ["لاتيه قرفة وفانيليا", "Cinnamon vanilla latte"], ["طعم السينابون في كوباية لاتيه.", "Cinnamon roll taste in a latte."], [syrup("cinnamon", 22.5), syrup("vanilla", 22.5)], [shots(2), steamed(180)]),
  hotCoffee("hot-cinnamon-roll-latte", "cinnamon-caramel-latte", ["لاتيه قرفة وكراميل", "Cinnamon caramel latte"], ["قرفة كتير وكراميل، حلو ودافي.", "Plenty of cinnamon and caramel, sweet and warm."], [syrup("cinnamon", 30), syrup("caramel", 15)], [shots(1), steamed(180)]),
  hotCoffee("cinnamon-mocha", "cinnamon-mocha", ["موكا بالقرفة", "Cinnamon mocha"], ["شوكولاتة غامقة بلمسة قرفة.", "Dark chocolate with a touch of cinnamon."], [syrup("cinnamon", 15), topping("chocolate", 30)], [shots(1), steamed(180)]),
  hotCoffee("cinnamon-white-mocha", "cinnamon-white-mocha", ["موكا بيضاء بالقرفة", "Cinnamon white mocha"], ["شوكولاتة بيضاء كريمي مع القرفة.", "Creamy white chocolate with cinnamon."], [syrup("cinnamon", 15), topping("white-chocolate", 30)], [shots(2), steamed(180)]),
  hotCoffee("cinnamon-french-toast-latte", "cinnamon-marshmallow-latte", ["لاتيه قرفة ومارشميلو", "Cinnamon marshmallow latte"], ["مارشميلو محمص وقرفة على لاتيه سخن.", "Toasted marshmallow and cinnamon in a hot latte."], [syrup("cinnamon", 15), syrup("toasted-marshmallow", 15)], [shots(2), steamed(180)]),
  icedCoffee("cinnamon-shaken-espresso", "cinnamon-iced-latte", ["آيس لاتيه قرفة", "Cinnamon iced latte"], ["إسبريسو وقرفة ولبن ساقع.", "Espresso, cinnamon and cold milk."], [syrup("cinnamon", 30)], [shots(2), milk(150)]),
  icedCoffee("cherry-spiced-iced-coffee", "cinnamon-cherry-iced-latte", ["آيس لاتيه كريز وقرفة", "Cherry cinnamon iced latte"], ["كريز بلمسة قرفة خفيفة على لبن ساقع.", "Cherry with a light touch of cinnamon over cold milk."], [syrup("cherry", 22.5), syrup("cinnamon", 7.5)], [shots(1), milk(150)]),
  cold("apple-pie-lemonade", "apple-cinnamon-lemonade", ["ليمونادة تفاح وقرفة", "Apple cinnamon lemonade"], ["طعم فطيرة التفاح في ليمونادة.", "Apple pie taste in a lemonade."], [syrup("cinnamon", 15), pure("green-apple", 15)], [lemonade(210)]),
  cold("cinnamon-banana-lemonade", "banana-cinnamon-lemonade", ["ليمونادة موز وقرفة", "Banana cinnamon lemonade"], ["موز وقرفة وليمونادة، خلطة مختلفة.", "Banana, cinnamon and lemonade: something different."], [syrup("cinnamon", 15), pure("banana", 15)], [lemonade(210)]),
  cold("spiced-pom-soda", "pomegranate-cinnamon-soda", ["صودا رمان وقرفة", "Pomegranate cinnamon soda"], ["رمان وقرفة وأناناس على صودا.", "Pomegranate, cinnamon and pineapple over soda."], [syrup("cinnamon", 15), syrup("pomegranate", 15)], [pineJuice(30), soda(150)]),
  cold("cinnamon-peach-tea", "peach-cinnamon-iced-tea", ["آيس تي خوخ وقرفة", "Peach cinnamon iced tea"], ["شاي ساقع بالخوخ والقرفة.", "Iced tea with peach and cinnamon."], [syrup("cinnamon", 15), syrup("peach", 6)], [tea(210)]),
  milkshake("snickerdoodle-shake", "cinnamon-cookie-milkshake", ["ميلك شيك قرفة وبسكويت", "Cinnamon cookie milkshake"], ["قرفة وبسكويت وآيس كريم فانيليا.", "Cinnamon, biscuit and vanilla ice cream."], [syrup("cinnamon", 15), topping("cinnamon-biscuit", 15)], [milk(30), scoops(3)]),
  hotCoffee("https://www.homegrounds.co/popcorn-latte/", "popcorn-latte", ["لاتيه فشار", "Popcorn latte"], ["لاتيه بطعم الفشار بالزبدة.", "A latte with a buttery popcorn taste."], [syrup("popcorn", 20)], [shots(2), steamed(150)]),
  icedCoffee("https://www.nextdaycoffee.co.uk/blog/monin-recipe-idea/", "popcorn-caramel-iced-latte", ["آيس لاتيه فشار بالكراميل", "Caramel popcorn iced latte"], ["فشار بالكراميل بتاع السينما، على قهوة ساقعة.", "Cinema caramel popcorn over iced coffee."], [syrup("popcorn", 15), syrup("caramel", 15)], [shots(2), milk(150)]),
  // The source uses a crème brûlée syrup; ours is caramel.
  hotCoffee(POPCORN, "popcorn-caramel-latte", ["لاتيه فشار وكراميل", "Caramel popcorn latte"], ["فشار ولمسة كراميل على لاتيه سخن.", "Popcorn and a touch of caramel in a hot latte."], [syrup("popcorn", 20), syrup("caramel", 10)], [shots(1), steamed(120)]),
  frappeDrink("POPCORN", "popcorn-vanilla-frappe", ["فرابيه فشار", "Popcorn frappé"], ["فشار وفانيليا مضروبين بالثلج.", "Popcorn and vanilla blended with ice."], [syrup("popcorn", 30), frappe("vanilla")], undefined, [], 120),
  hotCoffee("https://barkonsult.no/blogs/inspiration/chocolate-cookie-latte", "chocolate-cookies-latte", ["لاتيه كوكيز الشوكولاتة", "Chocolate cookies latte"], ["لاتيه كبير بطعم الكوكيز.", "A large latte that tastes of cookies."], [syrup("chocolate-cookies", 20)], [shots(2), steamed(250)]),
  hotCoffee(uk("chocolate_Cookie"), "chocolate-cookies-caramel-latte", ["لاتيه كوكيز وكراميل", "Caramel cookies latte"], ["كوكيز شوكولاتة وصوص كراميل.", "Chocolate cookies and caramel sauce."], [syrup("chocolate-cookies", 15), topping("caramel", 15)], [shots(1), steamed(150)]),
  hotCoffee(uk("chocolate_Cookie"), "chocolate-cookies-cappuccino", ["كابتشينو كوكيز الشوكولاتة", "Chocolate cookies cappuccino"], ["رغوة لبن بطعم الكوكيز على إسبريسو.", "Cookie-flavored milk foam over espresso."], [syrup("chocolate-cookies", 30)], [shots(1), steamed(150)]),
  hotCoffee(uk("chocolate_Cookie"), "chocolate-cookies-almond-latte", ["لاتيه كوكيز ولوز", "Almond cookies latte"], ["كوكيز شوكولاتة ولمسة لوز.", "Chocolate cookies with a touch of almond."], [syrup("chocolate-cookies", 20), syrup("almond", 5)], [shots(1), steamed(100)]),

  // More for the products that had few
  // The first four sources use a neutral energy syrup; the next ones a fruit-flavored one, ours is plain.
  cold("glacier-clear-lemonade", "energy-lemonade", ["ليمونادة إنرجي", "Energy lemonade"], ["ليمونادة ساقعة بطعم الإنرجي.", "A cold lemonade with an energy drink taste."], [syrup("energy", 30)], [lemonade(210)]),
  cold("glacier-clear-iced-tea", "energy-iced-tea", ["آيس تي إنرجي", "Energy iced tea"], ["شاي ساقع بطعم الإنرجي.", "Iced tea with an energy drink taste."], [syrup("energy", 30)], [tea(210)]),
  cold("glacier-blue-soda", "energy-blue-curacao-soda", ["صودا إنرجي وبلو كوراساو", "Blue curaçao energy soda"], ["صودا زرقا بطعم الإنرجي.", "A blue soda with an energy drink taste."], [syrup("energy", 30), syrup("blue-curacao", 15)], [soda(210)]),
  cold("passion-berry-spark", "energy-passion-strawberry-lemonade", ["ليمونادة إنرجي باشن فروت وفراولة", "Passion strawberry energy lemonade"], ["باشن فروت وفراولة وإنرجي على ليمونادة.", "Passion fruit, strawberry and energy over lemonade."], [syrup("energy", 30), syrup("passion-fruit", 15), pure("strawberry", 15)], [lemonade(180)]),
  cold("yumberry-red-pom-cherry-soda", "energy-pomegranate-cherry-soda", ["صودا إنرجي رمان وكريز", "Pomegranate cherry energy soda"], ["رمان وكريز مع الإنرجي.", "Pomegranate and cherry with energy."], [syrup("energy", 30), syrup("pomegranate", 7.5), syrup("cherry", 7.5)], [soda(210)]),
  cold("yumberry-red-peach-berry", "energy-peach-raspberry-soda", ["صودا إنرجي خوخ وتوت أحمر", "Peach raspberry energy soda"], ["خوخ وتوت أحمر مع الإنرجي.", "Peach and raspberry with energy."], [syrup("energy", 30), syrup("peach", 7.5), syrup("raspberry", 7.5)], [soda(210)]),
  cold("starfruit-yellow-tropical-surf", "energy-pineapple-coconut-soda", ["صودا إنرجي أناناس وجوز هند", "Pineapple coconut energy soda"], ["طعم استوائي مع الإنرجي.", "A tropical taste with energy."], [syrup("energy", 30), syrup("pineapple", 7.5), syrup("coconut", 7.5)], [soda(210)]),
  cold("pink-watermelon-soda", "energy-watermelon-soda", ["صودا إنرجي وبطيخ", "Watermelon energy soda"], ["بطيخ منعش مع الإنرجي.", "Fresh watermelon with energy."], [syrup("energy", 30), syrup("watermelon", 15)], [soda(210)]),
  cold("blue-banana", "energy-blue-banana-soda", ["صودا إنرجي وموز", "Blue banana energy soda"], ["موز وبلو كوراساو وإنرجي.", "Banana, blue curaçao and energy."], [syrup("energy", 30), syrup("blue-curacao", 7.5), syrup("banana", 7.5)], [soda(210)]),
  hotCoffee("sticky-toffee-latte", "butterscotch-caramel-latte", ["لاتيه باترسكوتش وكراميل", "Butterscotch caramel latte"], ["باترسكوتش وصوص كراميل على لاتيه سخن.", "Butterscotch and caramel sauce in a hot latte."], [syrup("butterscotch", 22.5), topping("caramel", 15)], [shots(1), steamed(180)]),
  hotMilk("https://www.torani.com/butterscotch-steamer.html", "butterscotch-steamer", ["لبن سخن بالباترسكوتش", "Butterscotch steamer"], ["لبن دافي بطعم الباترسكوتش من غير قهوة.", "Warm milk with butterscotch, no coffee."], [syrup("butterscotch", 30)], [steamed(240)]),
  cold("butterscotch-milk-tea", "butterscotch-milk-tea", ["شاي بلبن وباترسكوتش", "Butterscotch milk tea"], ["شاي بلبن ساقع بطعم الباترسكوتش.", "Cold milk tea with butterscotch."], [syrup("butterscotch", 22.5)], [milk(45), tea(120)]),
  milkshake("cinnamon-butterscotch-milkshake", "cinnamon-butterscotch-milkshake", ["ميلك شيك باترسكوتش وقرفة", "Cinnamon butterscotch milkshake"], ["باترسكوتش وقرفة وآيس كريم.", "Butterscotch, cinnamon and ice cream."], [syrup("butterscotch", 22.5), syrup("cinnamon", 22.5)], [milk(60), ml(120, "آيس كريم فانيليا", "vanilla ice cream")]),
  milkshake("fair-day", "cotton-candy-milkshake", ["ميلك شيك غزل البنات", "Cotton candy milkshake"], ["ميلك شيك أزرق بطعم غزل البنات.", "A blue milkshake that tastes of cotton candy."], [syrup("blue-cotton-candy", 45)], [milk(60), scoops(3)]),
  cold("blue-moon-mocktail", "cotton-candy-lemon-soda", ["صودا غزل البنات بالليمون", "Cotton candy lemon soda"], ["غزل البنات مع حموضة الليمون.", "Cotton candy with tangy lemon."], [syrup("blue-cotton-candy", 30)], [lemon(15), soda(150)]),
  cold("bluesday", "cotton-candy-cream-soda", ["كريم صودا غزل البنات", "Cotton candy cream soda"], ["صودا زرقا بلمسة كريمة.", "A blue soda with a touch of cream."], [syrup("blue-cotton-candy", 30)], [cream(30), soda(150)]),
  cold("pitch-punch", "cotton-candy-punch", ["صودا بانش غزل البنات", "Cotton candy punch soda"], ["غزل البنات وليمونادة وصودا ليمون.", "Cotton candy, lemonade and lemon soda."], [syrup("blue-cotton-candy", 22.5)], [lemonade(60), lemonSoda(150)]),
  cold("cotton-candy-pom-pop", "pomegranate-cotton-candy-soda", ["صودا رمان وغزل البنات", "Pomegranate cotton candy soda"], ["رمان وغزل البنات على صودا ليمون.", "Pomegranate and cotton candy over lemon soda."], [syrup("pomegranate", 15), syrup("blue-cotton-candy", 7.5)], [lemonSoda(180)]),
  shaken("little-patriot", "cotton-candy-milk", ["لبن غزل البنات", "Cotton candy milk"], ["لبن ساقع أزرق.", "Cold blue milk."], [syrup("blue-cotton-candy", 37.5)], [milk(240)]),
  cold("cloudy-cold-brew-lemonade", "cotton-candy-coffee-lemonade", ["ليمونادة قهوة وغزل البنات", "Cotton candy coffee lemonade"], ["قهوة ساقعة وليمونادة ولمسة غزل البنات.", "Cold coffee, lemonade and a touch of cotton candy."], [syrup("blue-cotton-candy", 15)], [lemonade(90), ml(120, "قهوة مفلترة ساقعة", "cold brewed coffee")]),
  hotCoffee("https://www.pamark.fi/media/catalog/product//9/5/9551e97d5ec82d60d2f28b7e7739981512b36ae7_2890121.pdf", "popcorn-mocha", ["موكا فشار", "Popcorn mocha"], ["شوكولاتة غامقة وفشار مع إسبريسو.", "Dark chocolate and popcorn with espresso."], [syrup("popcorn", 15), topping("chocolate", 15)], [shots(1), steamed(180)]),
  frappeDrink("https://www.pamark.fi/media/catalog/product//9/5/9551e97d5ec82d60d2f28b7e7739981512b36ae7_2890121.pdf", "caramel-popcorn-frappe", ["فرابيه فشار بالكراميل", "Caramel popcorn frappé"], ["فرابيه قهوة بالفشار والكراميل.", "A coffee frappé with popcorn and caramel."], [syrup("popcorn", 20), topping("caramel", 15), frappe("coffee")], undefined, [], 100),
  shaken("https://twinings.co.uk/blogs/recipes/chocolate-cookie-tea-shake", "chocolate-cookies-tea-shake", ["شاي مخفوق بالكوكيز", "Chocolate cookies tea shake"], ["شاي أسود مخفوق بطعم الكوكيز.", "Shaken black tea with a cookie taste."], [syrup("chocolate-cookies", 20)], [ml(160, "شاي أسود", "brewed black tea")]),
  milkshake("cappuccino-milkshake", "cappuccino-milkshake", ["ميلك شيك كابتشينو", "Cappuccino milkshake"], ["قهوة وآيس كريم في كوباية واحدة.", "Coffee and ice cream in one glass."], [syrup("cafe-coffee", 45)], [shots(1), milk(60), scoops(3)]),
  cold("espresso-tonic", "coffee-tonic", ["تونيك قهوة", "Coffee tonic"], ["قهوة وتونيك، خفيف ومنعش.", "Coffee and tonic, light and fresh."], [syrup("cafe-coffee", 30)], [tonic(180)]),
  hotCoffee("coffee-crisp-latte", "coffee-chocolate-latte", ["لاتيه قهوة وشوكولاتة", "Coffee chocolate latte"], ["قهوة دوبل ولمسة شوكولاتة.", "Double coffee with a touch of chocolate."], [syrup("cafe-coffee", 15), topping("chocolate", 15)], [shots(2), steamed(180)]),
  cold("espresso-cola", "coffee-cola", ["كولا بالقهوة", "Coffee cola"], ["قهوة وكولا ساقعة.", "Coffee and cold cola."], [syrup("cafe-coffee", 22.5)], [ml(150, "كولا", "cola")]),
  shaken("wet-wookiee", "coconut-coffee-shaken", ["إسبريسو مخفوق بجوز الهند", "Shaken coconut coffee"], ["إسبريسو وجوز هند ولمسة كريمة.", "Espresso, coconut and a touch of cream."], [syrup("cafe-coffee", 15), syrup("coconut", 15)], [shots(2), cream(30)]),
  hotCoffee("jelly-doughnut-latte", "blueberry-doughnut-latte", ["لاتيه دونات توت أزرق", "Blueberry doughnut latte"], ["طعم الدونات المحشية توت أزرق.", "Tastes like a blueberry-filled doughnut."], [syrup("blueberry", 22.5), topping("white-chocolate", 7.5)], [shots(1), steamed(180)]),
  cold("blueberry-crumble-iced-coffee", "blueberry-biscuit-iced-coffee", ["قهوة ساقعة توت أزرق وبسكويت", "Blueberry biscuit iced coffee"], ["توت أزرق وبسكويت مع قهوة ساقعة.", "Blueberry and biscuit with cold coffee."], [syrup("blueberry", 15), topping("cinnamon-biscuit", 15)], [milk(60), ml(150, "قهوة مفلترة ساقعة", "cold brewed coffee")]),
  shaken("mississippi-chocolate-milk", "blueberry-chocolate-milk", ["لبن شوكولاتة بالتوت الأزرق", "Blueberry chocolate milk"], ["شوكولاتة ولبن ساقع بالتوت الأزرق.", "Chocolate and cold milk with blueberry."], [topping("chocolate", 30), topping("blueberry", 30)], [milk(360)]),
  hotCoffee("love-letter-latte", "blueberry-topping-white-latte", ["لاتيه أبيض بصوص التوت الأزرق", "Blueberry white chocolate latte"], ["شوكولاتة بيضاء وصوص توت أزرق.", "White chocolate and blueberry sauce."], [topping("white-chocolate", 30), topping("blueberry", 15)], [shots(2), steamed(180)]),
  cold("blueberry-white-chocolate-italian-cream-soda", "blueberry-white-chocolate-soda", ["صودا توت أزرق وشوكولاتة بيضاء", "Blueberry white chocolate soda"], ["صودا كريمي بطعم التوت الأزرق.", "A creamy blueberry soda."], [syrup("blueberry", 15), topping("white-chocolate", 15)], [milk(15), soda(180)]),
  cold("easy-lemonade", "easy-lemonade", ["ليمونادة سريعة", "Easy lemonade"], ["ليمونادة في أقل من دقيقة.", "Lemonade in under a minute."], [pure("lemon", 60)], [x("3 قطع ليمون", "3 lemon pieces"), ml(180, "مياه باردة", "cold water")]),
  cold("fruit-stand-lemonade", "lemon-strawberry-lemonade", ["ليمونادة بالفراولة", "Strawberry fruit-stand lemonade"], ["ليمون وفراولة ومياه ساقعة.", "Lemon, strawberry and cold water."], [pure("lemon", 37.5), syrup("strawberry", 22.5)], [x("3 قطع ليمون", "3 lemon pieces"), ml(150, "مياه باردة", "cold water")]),
  cold("pineapple-lemonade-1", "pineapple-pure-lemonade", ["ليمونادة أناناس بيور", "Pure pineapple lemonade"], ["ليمونادة ساقعة بالأناناس.", "A cold pineapple lemonade."], [pure("pineapple", 15)], [lemonade(210)]),
  cold("pineapple-palmer", "pineapple-tea-lemonade", ["شاي وليمونادة بالأناناس", "Pineapple tea lemonade"], ["نص شاي ونص ليمونادة مع أناناس.", "Half tea, half lemonade, with pineapple."], [pure("pineapple", 15)], [lemonade(90), tea(90)]),
  cold("pineapple-paradise", "pineapple-tonic", ["تونيك أناناس", "Pineapple tonic"], ["أناناس وليمون وتونيك.", "Pineapple, lemon and tonic."], [pure("pineapple", 15)], [pineJuice(60), lemon(22.5), tonic(90)]),
  cold("tropical-sparkling-milk-tea", "sparkling-pineapple-milk-tea", ["شاي أناناس فوار", "Sparkling pineapple milk tea"], ["شاي وكريمة وصودا بالأناناس.", "Tea, cream and soda with pineapple."], [pure("pineapple", 15)], [tea(90), cream(30), soda(60)]),
  cold("pineapple-upside-down-soda-1", "pineapple-pomegranate-soda", ["صودا أناناس ورمان", "Pineapple pomegranate soda"], ["أناناس ورمان على صودا ليمون.", "Pineapple and pomegranate over lemon soda."], [syrup("pineapple", 15), syrup("pomegranate", 7.5)], [pineJuice(30), lemonSoda(180)]),
  cold("peach-berry-lemonade", "blackberry-peach-lemonade", ["ليمونادة توت أسود وخوخ", "Blackberry peach lemonade"], ["توت أسود وخوخ وليمونادة.", "Blackberry, peach and lemonade."], [pure("blackberry", 15), syrup("peach", 6)], [lemonade(180)]),
  cold("blackberry-mango-lemonade", "blackberry-mango-lemonade", ["ليمونادة مانجو وتوت أسود بيور", "Pure blackberry mango lemonade"], ["توت أسود ومانجو وليمونادة.", "Blackberry, mango and lemonade."], [pure("blackberry", 15), syrup("mango", 6)], [lemonade(180)]),
  cold("double-berry-refresher", "blackberry-cranberry-refresher", ["صودا توت أسود وكرانبيري", "Blackberry cranberry soda"], ["توت أسود وكرانبيري ولايم على صودا.", "Blackberry, cranberry and lime over soda."], [pure("blackberry", 30)], [cranberry(90), ml(30, "عصير لايم", "lime juice"), soda(60)]),
  cold("pomegranate-raspberry-arnold-palmer", "raspberry-pomegranate-tea-lemonade", ["شاي وليمونادة توت أحمر ورمان", "Raspberry pomegranate tea lemonade"], ["توت أحمر ورمان مع شاي وليمونادة.", "Raspberry and pomegranate with tea and lemonade."], [pure("raspberry", 15), syrup("pomegranate", 7.5)], [tea(90), lemonade(120)]),
  cold("salted-raspberry-passion-lemonade", "raspberry-passion-lemonade", ["ليمونادة توت أحمر وباشن فروت", "Raspberry passion lemonade"], ["توت أحمر وباشن فروت وليمونادة.", "Raspberry, passion fruit and lemonade."], [pure("raspberry", 30), syrup("passion-fruit", 6)], [lemonade(210)]),
  cold("razzfresher", "raspberry-green-tea-lemonade", ["شاي أخضر وليمونادة بالتوت الأحمر", "Raspberry green tea lemonade"], ["توت أحمر وشاي أخضر وليمونادة.", "Raspberry, green tea and lemonade."], [pure("raspberry", 30)], [greenTea(90), lemonade(90)]),
  blended("raspberry-banana-smoothie", "raspberry-banana-smoothie", ["سموزي توت أحمر وموز", "Raspberry banana smoothie"], ["توت أحمر وموز وزبادي.", "Raspberry, banana and yogurt."], [pure("raspberry", 30), pure("banana", 15)], [milk(60), yogurt(120)]),
  cold("peach-refresher", "peach-green-tea-refresher", ["شاي أخضر بالخوخ والليمون", "Peach green tea refresher"], ["خوخ وليمون وشاي أخضر ساقع.", "Peach, lemon and cold green tea."], [pure("peach", 30)], [lemon(15), greenTea(180)]),
  icedCoffee("polar-berry-mocha", "mixberry-iced-mocha", ["آيس موكا ميكس بيري", "Mixberry iced mocha"], ["ميكس بيري وشوكولاتة غامقة على لبن ساقع.", "Mixberry and dark chocolate over cold milk."], [pure("mixberry", 22.5), topping("chocolate", 30)], [shots(2), milk(150)]),
  cold("wildberry-sparkler", "mixberry-sparkler", ["صودا ميكس بيري", "Mixberry soda"], ["ميكس بيري وصودا، بسيطة ومنعشة.", "Mixberry and soda, simple and fresh."], [pure("mixberry", 30)], [soda(180)]),
  cold("mountain-melon-tea", "blackberry-watermelon-tea", ["شاي توت أسود وبطيخ", "Blackberry watermelon tea"], ["شاي ساقع بالتوت الأسود والبطيخ.", "Iced tea with blackberry and watermelon."], [syrup("blackberry", 15), syrup("watermelon", 7.5)], [tea(240)]),
  cold("melon-stach-soda", "pistachio-watermelon-soda", ["صودا فستق وبطيخ", "Pistachio watermelon soda"], ["فستق وبطيخ على صودا.", "Pistachio and watermelon over soda."], [syrup("pistachio", 30), syrup("watermelon", 6)], [soda(180)]),
  cold("passion-fruit-tea", "sugar-cane-passion-tea", ["شاي باشن فروت وقصب", "Sugar cane passion tea"], ["شاي ساقع بالباشن فروت والقصب.", "Iced tea with passion fruit and sugar cane."], [syrup("sugar-cane", 6), syrup("passion-fruit", 6)], [tea(180)]),
  milkshake("pom-pom-nut-shake", "pomegranate-pistachio-milkshake", ["ميلك شيك رمان وفستق", "Pomegranate pistachio milkshake"], ["رمان وفستق وآيس كريم.", "Pomegranate, pistachio and ice cream."], [syrup("pistachio", 22.5), syrup("pomegranate", 22.5)], [milk(60), scoops(3)]),
  icedCoffee("winter-in-dubai", "white-chocolate-pistachio-iced-latte", ["آيس لاتيه شوكولاتة بيضاء وفستق", "White chocolate pistachio iced latte"], ["شوكولاتة بيضاء وصوص فستق على لبن ساقع.", "White chocolate and pistachio sauce over cold milk."], [topping("white-chocolate", 15), topping("pistachio", 15)], [shots(2), milk(120)]),
  hotMilk("white-chocolate-pistachio-steamer", "white-chocolate-pistachio-steamer", ["لبن سخن شوكولاتة بيضاء وفستق", "White chocolate pistachio steamer"], ["لبن دافي بالشوكولاتة البيضاء والفستق.", "Warm milk with white chocolate and pistachio."], [topping("white-chocolate", 22.5), topping("pistachio", 22.5)], [steamed(180)]),
  icedCoffee("https://www.torani.com/dubai-chocolate-latte.html", "pistachio-chocolate-iced-latte", ["آيس لاتيه شوكولاتة وفستق", "Chocolate pistachio iced latte"], ["شوكولاتة وصوص فستق مع إسبريسو.", "Chocolate and pistachio sauce with espresso."], [topping("chocolate", 15), topping("pistachio", 30)], [shots(2), milk(180)]),
  // These sources use whole or crushed chocolate sandwich cookies; here our Borio topping gives the cookie taste.
  milkshake("coconut-oreo-milkshake", "coconut-borio-milkshake", ["ميلك شيك جوز هند وبوريو", "Coconut Borio milkshake"], ["جوز هند وبوريو وآيس كريم.", "Coconut, Borio and ice cream."], [syrup("coconut", 15), drizzle("borio")], [milk(240), scoops(4)]),
  milkshake("smoreo-milkshake", "marshmallow-borio-milkshake", ["ميلك شيك مارشميلو وبوريو", "Marshmallow Borio milkshake"], ["مارشميلو محمص وبوريو وآيس كريم شوكولاتة.", "Toasted marshmallow, Borio and chocolate ice cream."], [syrup("toasted-marshmallow", 60), drizzle("borio")], [milk(120), x("3 بولات آيس كريم شوكولاتة", "3 scoops chocolate ice cream")]),
];

/**
 * Most sources are American, for large and very sweet cups. Feras found the syrup too much (2026-12-28), so a drink with more syrup than these
 * published doses gets it reduced, every syrup in the same proportion; nothing is ever raised:
 * - coffee: 15 ml in a 12 oz (about 350 ml) cup, https://business.ringtons.co.uk/insights/resources/how-to-use-syrups/; 20 ml in the larger ones
 * - other drinks: 1 part syrup to 8 parts drink, https://monin1912.com/products/monin-lavender-syrup, which gives the 20 ml in a 360 ml glass
 *   of Monin's own recipes; at least 20 and at most 30 ml
 * - with fresh lemon juice up to 30 ml, because the syrup is what balances the sour
 */
const DOSES = [5, 7.5, 10, 15, 20, 25, 30];
const measured = (en: string) => Number(/^(\d+(?:\.\d+)?) ml /.exec(en)?.[1] ?? 0) || (/espresso shot/.test(en) ? 30 * parseInt(en) : 0);

function lighter(r: RecipeSeed): RecipeSeed {
  if (r.kind !== "DRINK") return r;
  const isSyrup = (i: Ing) => i.line === "syrups" && measured(i.en) > 0;
  const sum = (list: Ing[]) => list.reduce((n, i) => n + measured(i.en), 0) / r.servings;
  const now = sum(r.ingredients.filter(isSyrup));
  const rest = sum(r.ingredients.filter((i) => !i.line));
  const has = (re: RegExp) => r.ingredients.some((i) => !i.line && re.test(i.en));
  const most = has(/espresso|coffee|cold brew\b|steamed milk/) ? (rest > 240 ? 20 : 15)
    : sum(r.ingredients.filter((i) => /lemon juice|lime juice/.test(i.en))) >= 15 ? 30
    : Math.min(30, Math.max(20, rest / 8));
  if (now <= most) return r;
  const dose = (n: number) => DOSES.reduce((a, b) => (Math.abs(b - (n * most) / now) < Math.abs(a - (n * most) / now) ? b : a));
  return {
    ...r,
    ingredients: r.ingredients.map((i) => {
      if (!isSyrup(i)) return i;
      const to = `${dose(measured(i.en))} `;
      return { ...i, ar: i.ar.replace(/^[\d.]+ /, to), en: i.en.replace(/^[\d.]+ /, to) };
    }),
  };
}

export const MORE_RECIPES: RecipeSeed[] = AS_PUBLISHED.map(lighter);
