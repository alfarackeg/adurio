/**
 * More recipes, asked for by Feras on 2026-12-28. The amounts are starting points that nobody has tried yet, so the site must never call them tested.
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
  return { line: "frappe-mix", product: slug, ar: `3 معالق فرابيه ميكس ${p.ar} أدوريو`, en: `3 scoops Adurio ${p.en} frappé mix` };
};

const x = (ar: string, en: string): Ing => ({ ar, en });
const SHOT = x("شوت إسبريسو", "1 espresso shot");
const HOT_MILK = x("200 مل لبن", "200 ml milk");
const COLD_MILK = x("150 مل لبن بارد", "150 ml cold milk");
const ICE = x("ثلج", "Ice");
const ICE_CUP = x("كوباية ثلج", "1 cup of ice");
const HALF_LIME = x("نص ليمونة مقطعة", "Half a lime, cut into wedges");
const HALF_JUICE = x("عصير نص ليمونة", "Juice of half a lemon");
const JUICE = x("عصير ليمونة", "Juice of 1 lemon");
const MINT = x("6–8 ورقات نعناع", "6–8 mint leaves");
const SODA = x("150 مل صودا أو مياه فوارة", "150 ml soda or sparkling water");
const WATER = x("150 مل مياه باردة", "150 ml cold water");
const TEA = x("200 مل شاي بارد", "200 ml cold brewed tea");
const YOGURT = x("150 مل زبادي", "150 ml yogurt");
const TWO_SCOOPS = x("بولتين آيس كريم فانيليا", "2 scoops vanilla ice cream");
const THREE_SCOOPS = x("3 بولات آيس كريم فانيليا", "3 scoops vanilla ice cream");

const recipe = (slug: string, title: Text, summary: Text, ingredients: Ing[], steps: Text[], minutes: number, kind: RecipeSeed["kind"] = "DRINK"): RecipeSeed => ({
  slug, kind, titleAr: title[0], titleEn: title[1], summaryAr: summary[0], summaryEn: summary[1], prepMinutes: minutes, servings: 1, ingredients,
  stepsAr: steps.map((s) => s[0]).join("\n"), stepsEn: steps.map((s) => s[1]).join("\n"),
});

type Make = (slug: string, title: Text, summary: Text, ours: Ing[], finish?: Text, extra?: Ing[]) => RecipeSeed;

const hotCoffee: Make = (slug, title, summary, ours, finish = ["سيب طبقة رغوة على الوش وقدّمه سخن.", "Leave a layer of foam on top and serve hot."], extra = []) =>
  recipe(slug, title, summary, [...ours.slice(0, 1), SHOT, HOT_MILK, ...ours.slice(1), ...extra], [
    [`حط ${ours[0].ar.replace(/^\d+ مل /, "")} في الكوباية.`, `Add the ${ours[0].en.replace(/^\d+ ml Adurio /, "")} to the cup.`],
    ["اعمل شوت الإسبريسو فوقه وقلّب.", "Pull the espresso shot over it and stir."],
    ["سخّن اللبن وارغيه، وصبه بهدوء.", "Steam the milk and pour it in slowly."],
    finish,
  ], 5);

const icedCoffee: Make = (slug, title, summary, ours, finish = ["قلّب قبل الشرب.", "Stir before drinking."], extra = []) =>
  recipe(slug, title, summary, [...ours.slice(0, 1), SHOT, COLD_MILK, ICE, ...ours.slice(1), ...extra], [
    [`حط ${ours[0].ar.replace(/^\d+ مل /, "")} في الكوباية.`, `Add the ${ours[0].en.replace(/^\d+ ml Adurio /, "")} to the glass.`],
    ["املأ الكوباية ثلج وصب اللبن البارد.", "Fill the glass with ice and pour in the cold milk."],
    ["صب شوت الإسبريسو بهدوء على الوش عشان الطبقات تبان.", "Pour the espresso slowly on top so the layers show."],
    finish,
  ], 4);

const mojito: Make = (slug, title, summary, ours, finish = ["زيّن بالنعناع وشريحة ليمون.", "Garnish with mint and a lime slice."], extra = []) =>
  recipe(slug, title, summary, [...ours, HALF_LIME, MINT, x("ثلج مجروش", "Crushed ice"), SODA, ...extra], [
    ["اهرس الليمون والنعناع بخفة في الكوباية.", "Lightly muddle the lime and mint in the glass."],
    ours.length > 1 ? ["ضيف السيرب بالنوعين وقلّب.", "Add both syrups and stir."] : ["ضيف السيرب وقلّب.", "Add the syrup and stir."],
    ["املأ الكوباية ثلج مجروش وكمّل بالصودا.", "Fill the glass with crushed ice and top up with soda."],
    finish,
  ], 5);

const soda: Make = (slug, title, summary, ours, finish = ["قلّب بهدوء من تحت لفوق وقدّمه فورًا.", "Stir gently from the bottom up and serve right away."], extra = [HALF_JUICE]) =>
  recipe(slug, title, summary, [...ours, ...extra, ICE, SODA], [
    [extra.includes(HALF_JUICE) ? "حط النكهة وعصير الليمون في الكوباية." : "حط النكهة في الكوباية.", extra.includes(HALF_JUICE) ? "Add the flavor and lemon juice to the glass." : "Add the flavor to the glass."],
    ["املأ الكوباية ثلج.", "Fill the glass with ice."],
    ["كمّل بالصودا بهدوء عشان الفوران يفضل.", "Top up slowly with soda to keep the bubbles."],
    finish,
  ], 3);

const lemonade: Make = (slug, title, summary, ours, finish = ["زيّن بشريحة ليمون.", "Garnish with a lemon slice."], extra = []) =>
  recipe(slug, title, summary, [...ours, JUICE, WATER, ICE, ...extra], [
    ["حط النكهة وعصير الليمون في الكوباية وقلّب.", "Stir the flavor and lemon juice together in the glass."],
    ["ضيف المياه الباردة وقلّب لحد ما اللون يبقى واحد.", "Add the cold water and stir until the color is even."],
    ["ضيف الثلج، ودوق وظبط الليمون على ذوقك.", "Add ice, then taste and adjust the lemon."],
    finish,
  ], 4);

const icedTea: Make = (slug, title, summary, ours, finish = ["زيّن بشريحة ليمون أو ورقة نعناع.", "Garnish with a lemon slice or a mint leaf."]) =>
  recipe(slug, title, summary, [...ours, TEA, ICE], [
    ["اعمل الشاي وسيبه يبرد تمامًا.", "Brew the tea and let it cool completely."],
    ["حط السيرب في الكوباية وصب الشاي وقلّب.", "Add the syrup to the glass, pour in the tea and stir."],
    ["املأ الكوباية ثلج.", "Fill the glass with ice."],
    finish,
  ], 5);

const smoothie: Make = (slug, title, summary, ours, finish = ["صب في الكوباية وقدّم فورًا.", "Pour into the glass and serve right away."], extra = [YOGURT]) =>
  recipe(slug, title, summary, [...ours, ...extra, ICE_CUP], [
    ["حط كل المكونات في الخلاط والثلج في الآخر.", "Add everything to the blender, ice last."],
    ["اخلط لحد ما القوام يبقى ناعم من غير قطع ثلج.", "Blend until smooth with no pieces of ice."],
    finish,
  ], 5);

const milkshake: Make = (slug, title, summary, ours, finish = ["صب في كوباية ساقعة وقدّم فورًا.", "Pour into a chilled glass and serve right away."], extra = []) =>
  recipe(slug, title, summary, [ours[0], COLD_MILK, TWO_SCOOPS, ...ours.slice(1), ...extra], [
    ["حط اللبن والآيس كريم والنكهة في الخلاط.", "Add the milk, ice cream and flavor to the blender."],
    ["اخلط لحد ما القوام يبقى تقيل وناعم.", "Blend until thick and smooth."],
    finish,
  ], 5);

const frappeDrink: Make = (slug, title, summary, ours, finish = ["صب في الكوباية وزيّن بكريمة مخفوقة لو حابب.", "Pour into the glass and top with whipped cream if you like."], extra = []) =>
  recipe(slug, title, summary, [...ours, x("150 مل لبن", "150 ml milk"), ICE_CUP, ...extra], [
    ["حط اللبن في الخلاط الأول، وبعده الفرابيه ميكس وباقي النكهات والثلج.", "Pour the milk into the blender first, then the frappé mix, the other flavors and the ice."],
    ["اخلط لحد ما القوام يبقى كريمي وناعم.", "Blend until creamy and smooth."],
    finish,
  ], 5);

const juice: Make = (slug, title, summary, ours, finish = ["ضيف الثلج وقدّم.", "Add ice and serve."]) =>
  recipe(slug, title, summary, [...ours, x("200 مل مياه باردة", "200 ml cold water"), ICE], [
    ["حط صوص الفواكه في الكوباية أو الشيكر.", "Add the fruit sauces to a glass or shaker."],
    ["ضيف المياه الباردة وقلّب كويس لحد ما يدوب.", "Add the cold water and mix well until dissolved."],
    finish,
  ], 3);

const drizzled = (ar: string, en: string): Text => [`زيّن الكوباية من جوه بـ${ar} قبل ما تصب.`, `Drizzle ${en} inside the glass before pouring.`];

export const MORE_RECIPES: RecipeSeed[] = [
  // Coffee and hot chocolate
  icedCoffee("iced-caramel-latte", ["آيس لاتيه كراميل", "Iced caramel latte"], ["لاتيه ساقع بطبقات وطعم كراميل واضح.", "A layered iced latte with a clear caramel taste."], [syrup("caramel", 20), drizzle("caramel")], ["زيّن بخطوط توبينج كراميل وقلّب قبل الشرب.", "Finish with lines of caramel topping and stir before drinking."]),
  hotCoffee("vanilla-latte", ["لاتيه فانيليا", "Vanilla latte"], ["اللاتيه الكلاسيك بلمسة فانيليا ناعمة.", "The classic latte with a soft touch of vanilla."], [syrup("vanilla", 20)]),
  hotCoffee("hazelnut-latte", ["لاتيه بندق", "Hazelnut latte"], ["طعم البندق مع القهوة واللبن السخن.", "Hazelnut with coffee and hot milk."], [syrup("hazelnut", 20)]),
  hotCoffee("almond-latte", ["لاتيه لوز", "Almond latte"], ["لاتيه دافي بطعم اللوز.", "A warm latte with an almond taste."], [syrup("almond", 20)]),
  hotCoffee("toasted-marshmallow-latte", ["لاتيه مارشميلو محمص", "Toasted marshmallow latte"], ["طعم المارشميلو المحمص على لاتيه سخن.", "Toasted marshmallow over a hot latte."], [syrup("toasted-marshmallow", 20)]),
  hotCoffee("chocolate-mocha", ["موكا شوكولاتة", "Chocolate mocha"], ["قهوة وشوكولاتة في كوباية واحدة.", "Coffee and chocolate in one cup."], [topping("chocolate", 25)], ["زيّن بخط شوكولاتة على الرغوة وقدّمه سخن.", "Finish with a line of chocolate on the foam and serve hot."]),
  hotCoffee("cinnamon-biscuit-latte", ["لاتيه بسكويت بالقرفة", "Cinnamon biscuit latte"], ["لاتيه كريمي بطعم البسكويت والقرفة.", "A creamy latte with a biscuit and cinnamon taste."], [topping("cinnamon-biscuit", 20)], ["رش قرفة خفيفة على الوش وقدّمه سخن.", "Dust lightly with cinnamon and serve hot."]),
  hotCoffee("caramel-cappuccino", ["كابتشينو كراميل", "Caramel cappuccino"], ["كابتشينو برغوة عالية وطعم كراميل.", "A foamy cappuccino with caramel."], [syrup("caramel", 15), drizzle("caramel")], ["سيب رغوة عالية على الوش وزيّن بالكراميل.", "Leave a tall layer of foam and finish with caramel."]),
  icedCoffee("iced-white-chocolate-mocha", ["آيس موكا شوكولاتة بيضاء", "Iced white chocolate mocha"], ["شوكولاتة بيضاء وقهوة ولبن ساقع.", "White chocolate, coffee and cold milk."], [topping("white-chocolate", 25)], ["قلّب كويس عشان الشوكولاتة تدوب.", "Stir well so the chocolate melts in."]),
  icedCoffee("iced-coconut-latte", ["آيس لاتيه جوز الهند", "Iced coconut latte"], ["لاتيه ساقع بلمسة استوائية.", "An iced latte with a tropical touch."], [syrup("coconut", 20)]),
  icedCoffee("iced-mint-chocolate-mocha", ["آيس موكا شوكولاتة ونعناع", "Iced mint chocolate mocha"], ["شوكولاتة وقهوة ونهاية نعناع ساقعة.", "Chocolate and coffee with a cool mint finish."], [syrup("chocolate", 20), syrup("white-mint", 5)], ["ضيف سيرب النعناع الأبيض وقلّب.", "Add the white mint syrup and stir."]),
  recipe("hazelnut-hot-chocolate", ["هوت شوكليت بندق", "Hazelnut hot chocolate"], ["هوت شوكليت تقيل بطعم البندق لليالي الشتا.", "A rich hot chocolate with hazelnut for winter nights."], [topping("chocolate", 30), syrup("hazelnut", 10), x("200 مل لبن", "200 ml milk")], [
    ["سخّن اللبن من غير ما يغلي.", "Heat the milk without boiling it."],
    ["ضيف توبينج الشوكولاتة وقلّب لحد ما يدوب.", "Add the chocolate topping and whisk until it melts."],
    ["ضيف سيرب البندق وصب في الكوباية.", "Add the hazelnut syrup and pour into the cup."],
    ["زيّن بكريمة مخفوقة لو حابب.", "Top with whipped cream if you like."],
  ], 7),

  // Mojitos
  mojito("strawberry-mojito", ["موهيتو فراولة", "Strawberry mojito"], ["موهيتو أحمر منعش بالفراولة والنعناع.", "A refreshing red mojito with strawberry and mint."], [syrup("strawberry", 20), syrup("mojito", 15)]),
  mojito("passion-fruit-mojito", ["موهيتو باشن فروت", "Passion fruit mojito"], ["طعم استوائي حامض وحلو مع النعناع.", "Sweet and tangy tropical taste with mint."], [syrup("passion-fruit", 20), syrup("mojito", 15)]),
  mojito("classic-mojito", ["موهيتو كلاسيك", "Classic mojito"], ["ليمون ونعناع وصودا، الأصل اللي بيتطلب كل يوم.", "Lime, mint and soda: the original everyone orders."], [syrup("mojito", 30)]),
  mojito("watermelon-mojito", ["موهيتو بطيخ", "Watermelon mojito"], ["طعم الصيف في كوباية ساقعة.", "Summer in a cold glass."], [syrup("watermelon", 20), syrup("mojito", 15)]),
  mojito("pineapple-mojito", ["موهيتو أناناس", "Pineapple mojito"], ["أناناس ونعناع على ثلج مجروش.", "Pineapple and mint over crushed ice."], [syrup("pineapple", 20), syrup("mojito", 15)]),
  mojito("raspberry-mojito", ["موهيتو توت أحمر", "Raspberry mojito"], ["لون يخطف العين وطعم توت منعش.", "An eye-catching color and a fresh raspberry taste."], [syrup("raspberry", 20), syrup("mojito", 15)]),
  mojito("pomegranate-mojito", ["موهيتو رمان", "Pomegranate mojito"], ["رمان وليمون ونعناع بتوازن حلو.", "Pomegranate, lime and mint in balance."], [syrup("pomegranate", 20), syrup("mojito", 15)]),
  mojito("blackberry-mojito", ["موهيتو توت أسود", "Blackberry mojito"], ["موهيتو غامق اللون بطعم التوت الأسود.", "A deep-colored mojito with blackberry."], [syrup("blackberry", 20), syrup("mojito", 15)]),
  recipe("pina-colada-mocktail", ["موكتيل بينا كولادا", "Piña colada mocktail"], ["أناناس وجوز هند بقوام كريمي وثلج.", "Pineapple and coconut, creamy and icy."], [syrup("pina-colada", 30), syrup("pineapple", 10), COLD_MILK, ICE_CUP], [
    ["حط السيرب واللبن والثلج في الخلاط.", "Add the syrups, milk and ice to the blender."],
    ["اخلط لحد ما القوام يبقى ناعم.", "Blend until smooth."],
    ["صب في كوباية طويلة وزيّن بقطعة أناناس.", "Pour into a tall glass and garnish with a piece of pineapple."],
  ], 5),

  // Sodas, lemonades and iced tea
  soda("blue-curacao-soda", ["صودا بلو كوراساو", "Blue Curaçao soda"], ["صودا زرقا ساقعة بتلفت النظر.", "A cold blue soda that turns heads."], [syrup("blue-curacao", 30)]),
  soda("passion-fruit-soda", ["صودا باشن فروت", "Passion fruit soda"], ["باشن فروت وصودا ونعناع.", "Passion fruit, soda and mint."], [pure("passion-fruit", 30)], ["زيّن بالنعناع وقدّمه فورًا.", "Garnish with mint and serve right away."], [x("4–5 ورقات نعناع", "4–5 mint leaves")]),
  soda("green-apple-soda", ["صودا تفاح أخضر", "Green apple soda"], ["تفاح أخضر حامض وحلو مع الصودا.", "Sweet and tangy green apple with soda."], [pure("green-apple", 30)]),
  soda("cherry-cola-soda", ["صودا كولا وكريز", "Cherry cola soda"], ["كولا بلمسة كريز على ثلج كتير.", "Cola with a touch of cherry over plenty of ice."], [syrup("cola", 25), syrup("cherry", 10)], undefined, []),
  soda("pomegranate-soda", ["صودا رمان", "Pomegranate soda"], ["صودا رمان بلون أحمر غني.", "A pomegranate soda with a rich red color."], [syrup("pomegranate", 30)]),
  soda("watermelon-sour-soda", ["صودا بطيخ حامضة", "Sour watermelon soda"], ["بطيخ حلو مع لسعة حامضة.", "Sweet watermelon with a sour kick."], [syrup("watermelon", 20), syrup("sweet-and-sour", 15)], undefined, []),
  soda("bubble-gum-soda", ["صودا بابل جم", "Bubble gum soda"], ["صودا مرحة بطعم البابل جم.", "A playful soda with a bubble gum taste."], [syrup("bubble-gum", 30)], undefined, []),
  soda("blue-pineapple-soda", ["صودا بلو كوراساو وأناناس", "Blue Curaçao and pineapple soda"], ["لون البحر وطعم الأناناس.", "The color of the sea with a pineapple taste."], [syrup("blue-curacao", 20), syrup("pineapple", 15)]),
  soda("triple-sec-lemon-soda", ["صودا تريبل سك وليمون", "Triple sec and lemon soda"], ["نكهة حمضيات منعشة بالليمون والصودا.", "A fresh citrus flavor with lemon and soda."], [syrup("triple-sec", 25)]),
  lemonade("strawberry-lemonade", ["ليمونادة فراولة", "Strawberry lemonade"], ["ليمونادة وردي بطعم الفراولة.", "A pink lemonade with strawberry."], [pure("strawberry", 30)]),
  lemonade("blueberry-lemonade", ["ليمونادة توت أزرق", "Blueberry lemonade"], ["توت أزرق وليمون بلون مميز.", "Blueberry and lemon with a striking color."], [pure("blueberry", 30)]),
  lemonade("raspberry-lemonade", ["ليمونادة توت أحمر", "Raspberry lemonade"], ["ليمونادة منعشة بالتوت الأحمر.", "A refreshing raspberry lemonade."], [syrup("raspberry", 25)]),
  lemonade("mint-lemonade", ["ليمونادة نعناع", "Mint lemonade"], ["ليمون بالنعناع زي ما بنحبه في الحر.", "Lemon and mint, just right for a hot day."], [syrup("green-mint", 20)], ["زيّن بورق نعناع فريش.", "Garnish with fresh mint leaves."]),
  lemonade("watermelon-lemonade", ["ليمونادة بطيخ", "Watermelon lemonade"], ["بطيخ وليمون وثلج، منعشة وخفيفة.", "Watermelon, lemon and ice: light and refreshing."], [pure("watermelon", 35)]),
  lemonade("sugar-cane-lemonade", ["ليمونادة قصب", "Sugar cane lemonade"], ["طعم القصب مع الليمون الفريش.", "Sugar cane with fresh lemon."], [syrup("sugar-cane", 30)]),
  icedTea("peach-iced-tea", ["آيس تي خوخ", "Peach iced tea"], ["شاي ساقع بالخوخ، سهل وسريع.", "Iced tea with peach, quick and easy."], [syrup("peach", 25)]),
  icedTea("raspberry-iced-tea", ["آيس تي توت أحمر", "Raspberry iced tea"], ["شاي ساقع بطعم التوت الأحمر.", "Iced tea with raspberry."], [syrup("raspberry", 25)]),
  icedTea("passion-fruit-iced-tea", ["آيس تي باشن فروت", "Passion fruit iced tea"], ["شاي ساقع بلمسة استوائية.", "Iced tea with a tropical touch."], [syrup("passion-fruit", 25)]),

  // Smoothies and juices
  smoothie("strawberry-banana-smoothie", ["سموزي فراولة وموز", "Strawberry banana smoothie"], ["الخلطة اللي الكل بيحبها، تقيلة وكريمي.", "The mix everyone loves, thick and creamy."], [pure("strawberry", 35), syrup("banana", 15)]),
  smoothie("coconut-pineapple-smoothie", ["سموزي جوز هند وأناناس", "Coconut pineapple smoothie"], ["سموزي استوائي بجوز الهند والأناناس.", "A tropical smoothie with coconut and pineapple."], [pure("coconut", 30), syrup("pineapple", 20)]),
  smoothie("blueberry-smoothie", ["سموزي توت أزرق", "Blueberry smoothie"], ["توت أزرق وزبادي بقوام تقيل.", "Blueberry and yogurt with a thick texture."], [pure("blueberry", 45)]),
  smoothie("peach-smoothie", ["سموزي خوخ", "Peach smoothie"], ["سموزي خوخ ناعم وخفيف.", "A soft, light peach smoothie."], [pure("peach", 45)]),
  smoothie("mango-passion-smoothie", ["سموزي مانجو وباشن فروت", "Mango passion fruit smoothie"], ["حلاوة المانجو مع حموضة الباشن فروت.", "Sweet mango with tangy passion fruit."], [pure("mango", 35), pure("passion-fruit", 15)]),
  smoothie("kiwi-apple-smoothie", ["سموزي كيوي وتفاح أخضر", "Kiwi green apple smoothie"], ["سموزي أخضر منعش بين الحلو والحامض.", "A refreshing green smoothie, sweet and tangy."], [pure("kiwi", 35), pure("green-apple", 15)], undefined, [x("100 مل مياه باردة", "100 ml cold water")]),
  juice("mango-peach-juice", ["عصير مانجو وخوخ", "Mango peach juice"], ["عصير صيفي جاهز في دقايق.", "A summer juice ready in minutes."], [pure("mango", 35), pure("peach", 20)]),
  juice("strawberry-kiwi-juice", ["عصير فراولة وكيوي", "Strawberry kiwi juice"], ["فراولة حلوة مع كيوي حامض.", "Sweet strawberry with tangy kiwi."], [pure("strawberry", 35), pure("kiwi", 20)]),
  juice("watermelon-strawberry-juice", ["عصير بطيخ وفراولة", "Watermelon strawberry juice"], ["عصير أحمر خفيف ومنعش.", "A light and refreshing red juice."], [pure("watermelon", 35), pure("strawberry", 20)]),

  // Milkshakes
  milkshake("cinnamon-biscuit-milkshake", ["ميلك شيك بسكويت بالقرفة", "Cinnamon biscuit milkshake"], ["ميلك شيك تقيل بطعم البسكويت والقرفة.", "A thick milkshake with a biscuit and cinnamon taste."], [topping("cinnamon-biscuit", 35)], drizzled("توبينج البسكويت بالقرفة", "cinnamon biscuit topping")),
  milkshake("chocolate-milkshake", ["ميلك شيك شوكولاتة", "Chocolate milkshake"], ["شوكولاتة غنية وآيس كريم فانيليا.", "Rich chocolate with vanilla ice cream."], [topping("chocolate", 35)], drizzled("توبينج الشوكولاتة", "chocolate topping")),
  milkshake("vanilla-milkshake", ["ميلك شيك فانيليا", "Vanilla milkshake"], ["بسيط وكريمي ومحبوب من الكل.", "Simple, creamy and loved by everyone."], [syrup("vanilla", 25)]),
  milkshake("banana-caramel-milkshake", ["ميلك شيك موز وكراميل", "Banana caramel milkshake"], ["موز وكراميل في ميلك شيك تقيل.", "Banana and caramel in a thick milkshake."], [syrup("banana", 25), topping("caramel", 15)], drizzled("توبينج الكراميل", "caramel topping")),
  milkshake("blueberry-milkshake", ["ميلك شيك توت أزرق", "Blueberry milkshake"], ["ميلك شيك بلون وطعم التوت الأزرق.", "A milkshake with the color and taste of blueberry."], [syrup("blueberry", 30)]),
  milkshake("coconut-white-chocolate-milkshake", ["ميلك شيك جوز هند وشوكولاتة بيضاء", "Coconut white chocolate milkshake"], ["جوز هند وشوكولاتة بيضاء بقوام ناعم.", "Coconut and white chocolate, soft and smooth."], [syrup("coconut", 20), topping("white-chocolate", 20)]),
  milkshake("coffee-milkshake", ["ميلك شيك قهوة", "Coffee milkshake"], ["لعشاق القهوة اللي عايزينها ساقعة وحلوة.", "For coffee lovers who want it cold and sweet."], [syrup("cafe-coffee", 30)]),

  // Frappés
  frappeDrink("chocolate-frappe", ["فرابيه شوكولاتة", "Chocolate frappé"], ["فرابيه شوكولاتة تقيل بتوبينج على الوش.", "A thick chocolate frappé with topping on top."], [frappe("chocolate"), drizzle("chocolate")], ["صب في الكوباية وزيّن بتوبينج الشوكولاتة.", "Pour into the glass and finish with chocolate topping."]),
  frappeDrink("coffee-caramel-frappe", ["فرابيه قهوة بالكراميل", "Coffee caramel frappé"], ["قهوة ساقعة كريمي بخطوط كراميل.", "Cold creamy coffee with lines of caramel."], [frappe("coffee"), drizzle("caramel")], ["زيّن الكوباية بتوبينج الكراميل وصب الفرابيه.", "Drizzle caramel topping in the glass and pour in the frappé."]),
  frappeDrink("coffee-hazelnut-frappe", ["فرابيه قهوة وبندق", "Coffee hazelnut frappé"], ["قهوة وبندق في فرابيه كريمي.", "Coffee and hazelnut in a creamy frappé."], [frappe("coffee"), syrup("hazelnut", 15)]),
  frappeDrink("vanilla-cinnamon-biscuit-frappe", ["فرابيه فانيليا وبسكويت بالقرفة", "Vanilla cinnamon biscuit frappé"], ["فانيليا ناعمة مع طعم البسكويت.", "Smooth vanilla with a biscuit taste."], [frappe("vanilla"), topping("cinnamon-biscuit", 25)]),
  frappeDrink("strawberry-vanilla-frappe", ["فرابيه فانيليا وفراولة", "Vanilla strawberry frappé"], ["فرابيه وردي بطعم الفراولة والفانيليا.", "A pink frappé with strawberry and vanilla."], [frappe("vanilla"), pure("strawberry", 25)]),

  // Desserts
  recipe("chocolate-waffle", ["وافل شوكولاتة", "Chocolate waffle"], ["وافل سخن بتوبينج الشوكولاتة وآيس كريم.", "A warm waffle with chocolate topping and ice cream."], [topping("chocolate", 30), x("قطعة وافل", "1 waffle"), x("بولة آيس كريم فانيليا", "1 scoop vanilla ice cream")], [
    ["سخّن الوافل لحد ما يبقى مقرمش من بره.", "Heat the waffle until crisp outside."],
    ["حط بولة الآيس كريم في النص.", "Place the scoop of ice cream in the middle."],
    ["غرّق الوش بتوبينج الشوكولاتة وقدّم فورًا.", "Cover with chocolate topping and serve right away."],
  ], 6, "DESSERT"),
  recipe("caramel-banana-waffle", ["وافل كراميل وموز", "Caramel banana waffle"], ["وافل سخن بالموز والكراميل السايح.", "A warm waffle with banana and flowing caramel."], [topping("caramel", 30), x("قطعة وافل", "1 waffle"), x("موزة مقطعة شرايح", "1 banana, sliced")], [
    ["سخّن الوافل لحد ما يبقى مقرمش من بره.", "Heat the waffle until crisp outside."],
    ["رص شرايح الموز على الوش.", "Arrange the banana slices on top."],
    ["وزّع توبينج الكراميل وقدّم سخن.", "Pour over the caramel topping and serve warm."],
  ], 6, "DESSERT"),
  recipe("white-chocolate-strawberry-pancakes", ["بان كيك فراولة وشوكولاتة بيضاء", "White chocolate strawberry pancakes"], ["بان كيك طري بالفراولة والشوكولاتة البيضاء.", "Soft pancakes with strawberry and white chocolate."], [topping("white-chocolate", 25), pure("strawberry", 20), x("3 قطع بان كيك", "3 pancakes")], [
    ["رص البان كيك السخن في الطبق.", "Stack the warm pancakes on a plate."],
    ["وزّع صوص الفراولة بين الطبقات.", "Spread the strawberry sauce between the layers."],
    ["صب توبينج الشوكولاتة البيضاء على الوش.", "Pour the white chocolate topping over the top."],
  ], 8, "DESSERT"),
  recipe("cinnamon-biscuit-sundae", ["آيس كريم بسكويت بالقرفة", "Cinnamon biscuit ice-cream sundae"], ["آيس كريم فانيليا بتوبينج البسكويت بالقرفة.", "Vanilla ice cream with cinnamon biscuit topping."], [topping("cinnamon-biscuit", 30), THREE_SCOOPS, x("بسكويت مكسّر للتزيين", "Crushed biscuits to garnish")], [
    ["حط الآيس كريم في كوباية أو طبق.", "Scoop the ice cream into a glass or bowl."],
    ["صب توبينج البسكويت بالقرفة فوقه.", "Pour the cinnamon biscuit topping over it."],
    ["زيّن بالبسكويت المكسّر وقدّم فورًا.", "Garnish with crushed biscuits and serve right away."],
  ], 3, "DESSERT"),
  recipe("chocolate-caramel-sundae", ["آيس كريم شوكولاتة وكراميل", "Chocolate caramel ice-cream sundae"], ["توبينج شوكولاتة وكراميل على آيس كريم فانيليا.", "Chocolate and caramel toppings over vanilla ice cream."], [topping("chocolate", 20), topping("caramel", 15), THREE_SCOOPS], [
    ["حط نص الكراميل في قاع الكوباية.", "Put half the caramel at the bottom of the glass."],
    ["حط بولات الآيس كريم فوقه.", "Add the scoops of ice cream."],
    ["كمّل بالشوكولاتة وباقي الكراميل على الوش.", "Finish with the chocolate and the rest of the caramel."],
  ], 3, "DESSERT"),
  recipe("blueberry-cheesecake", ["تشيز كيك توت أزرق", "Blueberry cheesecake"], ["قطعة تشيز كيك بصوص التوت الأزرق.", "A slice of cheesecake with blueberry sauce."], [pure("blueberry", 25), x("قطعة تشيز كيك سادة", "1 slice plain cheesecake")], [
    ["طلّع التشيز كيك من التلاجة قبل التقديم على طول.", "Take the cheesecake out of the fridge just before serving."],
    ["صب صوص التوت الأزرق على الوش وسيبه ينزل على الجوانب.", "Pour the blueberry sauce on top and let it run down the sides."],
  ], 2, "DESSERT"),
  recipe("mango-yogurt-parfait", ["بارفيه زبادي ومانجو", "Mango yogurt parfait"], ["طبقات زبادي ومانجو وجرانولا.", "Layers of yogurt, mango and granola."], [pure("mango", 35), YOGURT, x("3 معالق جرانولا", "3 spoons granola")], [
    ["حط شوية من صوص المانجو في قاع الكوباية.", "Spoon some mango sauce into the bottom of the glass."],
    ["ضيف طبقة زبادي وبعدها طبقة جرانولا.", "Add a layer of yogurt, then a layer of granola."],
    ["كرر الطبقات واختم بالمانجو على الوش.", "Repeat the layers and finish with mango on top."],
  ], 5, "DESSERT"),
  recipe("strawberry-yogurt-parfait", ["بارفيه زبادي وفراولة", "Strawberry yogurt parfait"], ["زبادي وفراولة وجرانولا في كوباية.", "Yogurt, strawberry and granola in a glass."], [pure("strawberry", 35), YOGURT, x("3 معالق جرانولا", "3 spoons granola")], [
    ["حط شوية من صوص الفراولة في قاع الكوباية.", "Spoon some strawberry sauce into the bottom of the glass."],
    ["ضيف طبقة زبادي وبعدها طبقة جرانولا.", "Add a layer of yogurt, then a layer of granola."],
    ["كرر الطبقات واختم بالفراولة على الوش.", "Repeat the layers and finish with strawberry on top."],
  ], 5, "DESSERT"),
];
