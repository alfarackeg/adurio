/**
 * Starter content. Prices and sizes are intentionally empty — they are filled from the admin.
 * Product names come from the label photos list; verify any marked "verify" in MISSING.md.
 */

type Uses = (keyof typeof USES)[];

export const USES = {
  coffee: ["القهوة واللاتيه", "coffee & lattes"],
  iced: ["المشروبات المثلجة", "iced drinks"],
  mojito: ["الموهيتو والموكتيل", "mojitos & mocktails"],
  soda: ["الصودا والمشروبات الفوارة", "sodas & sparkling drinks"],
  lemonade: ["الليمونادة", "lemonade"],
  milkshake: ["الميلك شيك", "milkshakes"],
  smoothie: ["السموزي", "smoothies"],
  juice: ["العصائر الفريش", "fresh juices"],
  iceCream: ["الآيس كريم", "ice cream"],
  cakes: ["الكيك والتشيز كيك", "cakes & cheesecake"],
  waffles: ["الوافل والبان كيك", "waffles & pancakes"],
  yogurt: ["الزبادي والبارفيه", "yogurt & parfaits"],
  frappe: ["الفرابيه", "frappés"],
  tea: ["الشاي المثلج", "iced tea"],
  hotChoc: ["الهوت شوكليت", "hot chocolate"],
} as const;

export const categories = [
  {
    slug: "syrups", nameAr: "شراب النكهات", nameEn: "Flavor Syrups", color: "#2F6FD6",
    blurbAr: "لكل أنواع العصائر والمشروبات وتزيين الحلويات", blurbEn: "For every juice, drink and dessert decoration",
    introAr: "سيرب نكهات أدوريو بيُستخدم في إعداد جميع أنواع العصائر والمشروبات وتزيين الحلويات. اختار من نكهات الفواكه والحمضيات والنعناع والقهوة والمكسرات، لقائمة مشروبات الكافيه أو لمشروباتك في البيت.",
    introEn: "Adurio flavor syrups are used to make all kinds of juices and drinks and to decorate desserts. Choose from fruity, citrus, mint, coffee and nutty flavors for your café menu or your drinks at home.",
    seoTitleAr: "سيرب نكهات للكافيهات والمشروبات", seoTitleEn: "Flavor syrups for cafés and drinks",
    seoDescAr: "سيرب نكهات أدوريو: بلو كوراساو، فراولة، موهيتو، بندق، كراميل وأكتر للعصائر والقهوة والموكتيل. اطلب على واتساب.",
    seoDescEn: "Adurio flavor syrups — Blue Curaçao, strawberry, mojito, hazelnut and more for juices, coffee and mocktails. Order on WhatsApp.",
  },
  {
    slug: "pure-sauces", nameAr: "صوص الفواكه", nameEn: "Pure Sauces", color: "#D8343F",
    blurbAr: "طعم الفاكهة في كل كوباية", blurbEn: "Real fruit taste in every cup",
    introAr: "صوص الفواكه (بيور) من أدوريو للعصائر والسموزي والموهيتو والميلك شيك وتزيين الحلويات. ميكس بيري، مانجو، كيوي، فراولة وغيرها في زجاجات سهلة الصب.",
    introEn: "Adurio fruit pure sauces for juices, smoothies, mojitos, milkshakes and dessert toppings. Mixberry, mango, kiwi, strawberry and more in easy-pour bottles.",
    seoTitleAr: "صوص فواكه للعصائر والكافيهات", seoTitleEn: "Fruit pure sauces for juices and cafés",
    seoDescAr: "صوص فواكه أدوريو للعصائر والسموزي والموكتيل: مانجو، كيوي، ميكس بيري، فراولة وأكتر. اطلب على واتساب.",
    seoDescEn: "Adurio fruit pure sauces for juices, smoothies and mocktails: mango, kiwi, mixberry, strawberry and more. Order on WhatsApp.",
  },
  {
    slug: "toppings", nameAr: "صوص التوبينج", nameEn: "Toppings", color: "#6B3A1E",
    blurbAr: "لمسة حلوة على الآيس كريم والوافل والكيك", blurbEn: "A sweet finish for ice cream, waffles and cakes",
    introAr: "صوص توبينج أدوريو في زجاجات ضغط سهلة: شوكولاتة، كراميل، فستق، كوكيز وأكتر لتزيين الآيس كريم والوافل والكيك والمشروبات.",
    introEn: "Adurio dessert toppings in easy squeeze bottles: chocolate, caramel, pistachio, cookies and more for ice cream, waffles, cakes and drinks.",
    seoTitleAr: "صوص توبينج شوكولاتة وكراميل وفستق", seoTitleEn: "Chocolate, caramel and pistachio toppings",
    seoDescAr: "صوص توبينج أدوريو للآيس كريم والوافل والكيك: شوكولاتة، شوكولاتة بيضاء، كراميل، فستق، كوكيز. اطلب على واتساب.",
    seoDescEn: "Adurio toppings for ice cream, waffles and cakes: chocolate, white chocolate, caramel, pistachio, cookies. Order on WhatsApp.",
  },
  {
    slug: "frappe-mix", nameAr: "فرابيه ميكس", nameEn: "Frappé Mix", color: "#C9A27A",
    blurbAr: "فرابيه كريمي في دقيقة", blurbEn: "Creamy frappé in a minute",
    introAr: "فرابيه ميكس من أدوريو بنكهات الفانيليا والشوكولاتة والقهوة، في علب وأكياس، لتحضير فرابيه كريمي بسرعة في الكافيه أو البيت.",
    introEn: "Adurio frappé mix in vanilla, chocolate and coffee, in cans and pouches, for a quick creamy frappé at the café or at home.",
    seoTitleAr: "فرابيه ميكس فانيليا وشوكولاتة وقهوة", seoTitleEn: "Vanilla, chocolate and coffee frappé mix",
    seoDescAr: "فرابيه ميكس أدوريو: فانيليا، شوكولاتة، قهوة في علب وأكياس للكافيهات والبيت. اطلب على واتساب.",
    seoDescEn: "Adurio frappé mix: vanilla, chocolate and coffee in cans and pouches for cafés and home. Order on WhatsApp.",
  },
];

export const tasteGroups = [
  { slug: "fruity", nameAr: "فواكه", nameEn: "Fruity" },
  { slug: "citrus-mint", nameAr: "حمضيات ونعناع", nameEn: "Citrus & Mint" },
  { slug: "coffee-nutty", nameAr: "قهوة ومكسرات", nameEn: "Coffee & Nutty" },
  { slug: "sweet-creamy", nameAr: "حلو وكريمي", nameEn: "Sweet & Creamy" },
  { slug: "tropical", nameAr: "استوائي", nameEn: "Tropical" },
  { slug: "mocktail-bar", nameAr: "موكتيل وبار", nameEn: "Mocktail & Bar" },
];

export type P = { slug: string; ar: string; en: string; color: string; tastes: string[]; uses: Uses; featured?: boolean; noteAr?: string; noteEn?: string };

export const syrups: P[] = [
  { slug: "blue-curacao", ar: "بلو كوراساو", en: "Blue Curaçao", color: "#1E88E5", tastes: ["citrus-mint", "mocktail-bar"], uses: ["mojito", "soda", "lemonade", "iced"], featured: true, noteAr: "طعم الحمضيات ولون أزرق مميز.", noteEn: "Citrus taste with a signature blue color." },
  { slug: "strawberry", ar: "فراولة", en: "Strawberry", color: "#E53935", tastes: ["fruity"], uses: ["milkshake", "mojito", "juice", "iceCream"], featured: true },
  { slug: "cherry", ar: "كريز", en: "Cherry", color: "#B71C1C", tastes: ["fruity"], uses: ["soda", "mojito", "milkshake"] },
  { slug: "blueberry", ar: "توت أزرق", en: "Blueberry", color: "#3949AB", tastes: ["fruity"], uses: ["mojito", "smoothie", "milkshake"] },
  { slug: "raspberry", ar: "توت أحمر", en: "Raspberry", color: "#C2185B", tastes: ["fruity"], uses: ["mojito", "lemonade", "tea"] },
  { slug: "pomegranate", ar: "رمان", en: "Pomegranate", color: "#AD1457", tastes: ["fruity"], uses: ["mojito", "soda", "juice"] },
  { slug: "peach", ar: "خوخ", en: "Peach", color: "#FB8C00", tastes: ["fruity"], uses: ["tea", "soda", "smoothie"] },
  { slug: "passion-fruit", ar: "باشن فروت", en: "Passion Fruit", color: "#F9A825", tastes: ["tropical", "fruity"], uses: ["mojito", "soda", "lemonade"], featured: true },
  { slug: "watermelon", ar: "بطيخ", en: "Watermelon", color: "#EF5350", tastes: ["fruity"], uses: ["mojito", "soda", "juice"] },
  { slug: "mojito", ar: "موهيتو", en: "Mojito", color: "#43A047", tastes: ["citrus-mint", "mocktail-bar"], uses: ["mojito", "soda", "lemonade"], featured: true, noteAr: "طعم النعناع والليمون.", noteEn: "Mint and lime taste." },
  { slug: "green-mint", ar: "نعناع أخضر", en: "Green Mint", color: "#2E7D32", tastes: ["citrus-mint"], uses: ["mojito", "lemonade", "hotChoc", "iced"] },
  { slug: "white-mint", ar: "نعناع أبيض", en: "White Mint", color: "#80CBC4", tastes: ["citrus-mint"], uses: ["coffee", "hotChoc", "iced"] },
  { slug: "triple-sec", ar: "تريبل سك", en: "Triple Sec", color: "#FF9800", tastes: ["citrus-mint", "mocktail-bar"], uses: ["mojito", "soda", "lemonade"], noteAr: "طعم البرتقال.", noteEn: "Orange taste." },
  { slug: "hazelnut", ar: "بندق", en: "Hazelnut", color: "#8D6E63", tastes: ["coffee-nutty"], uses: ["coffee", "frappe", "hotChoc", "milkshake"], featured: true },
  { slug: "cafe-coffee", ar: "كافيه كوفي", en: "Café Coffee", color: "#5D4037", tastes: ["coffee-nutty"], uses: ["coffee", "frappe", "milkshake"] },
  { slug: "toasted-marshmallow", ar: "مارشميلو محمص", en: "Toasted Marshmallow", color: "#D7B899", tastes: ["sweet-creamy"], uses: ["coffee", "hotChoc", "milkshake"] },
  { slug: "sugar-cane", ar: "قصب", en: "Sugar Cane", color: "#9CCC65", tastes: ["sweet-creamy"], uses: ["juice", "lemonade", "mojito"] },
  { slug: "sweet-and-sour", ar: "سويت آند ساور", en: "Sweet & Sour", color: "#CDDC39", tastes: ["citrus-mint", "mocktail-bar"], uses: ["mojito", "soda", "lemonade"] },
  { slug: "pina-colada", ar: "بينا كولادا", en: "Piña Colada", color: "#FDD835", tastes: ["tropical", "mocktail-bar"], uses: ["smoothie", "mojito", "milkshake"], noteAr: "أناناس وجوز هند.", noteEn: "Pineapple and coconut." },
  { slug: "coconut", ar: "جوز الهند", en: "Coconut", color: "#BCAAA4", tastes: ["tropical", "sweet-creamy"], uses: ["coffee", "smoothie", "milkshake"] },
  { slug: "cola", ar: "كولا", en: "Cola", color: "#4E342E", tastes: ["mocktail-bar"], uses: ["soda", "iced"] },
  { slug: "vanilla", ar: "فانيليا", en: "Vanilla", color: "#F3E5AB", tastes: ["sweet-creamy"], uses: ["coffee", "frappe", "milkshake", "cakes"] },
  { slug: "energy", ar: "إنرجي", en: "Energy", color: "#FF6F00", tastes: ["mocktail-bar"], uses: ["soda", "iced", "mojito"] },
  { slug: "pistachio", ar: "فستق", en: "Pistachio", color: "#9CCC65", tastes: ["coffee-nutty"], uses: ["coffee", "milkshake", "frappe"] },
  { slug: "mango", ar: "مانجو", en: "Mango", color: "#FFA000", tastes: ["tropical", "fruity"], uses: ["juice", "smoothie", "mojito"] },
  { slug: "almond", ar: "لوز", en: "Almond", color: "#D7CCC8", tastes: ["coffee-nutty"], uses: ["coffee", "frappe", "milkshake"] },
];

export const pureSauces: P[] = [
  { slug: "mixberry", ar: "ميكس بيري", en: "Mixberry", color: "#8E24AA", tastes: ["fruity"], uses: ["smoothie", "mojito", "yogurt", "cakes"], featured: true },
  { slug: "strawberry", ar: "فراولة", en: "Strawberry", color: "#E53935", tastes: ["fruity"], uses: ["milkshake", "smoothie", "cakes", "waffles"] },
  { slug: "blueberry", ar: "توت أزرق", en: "Blueberry", color: "#3949AB", tastes: ["fruity"], uses: ["cakes", "yogurt", "smoothie"] },
  { slug: "mango", ar: "مانجو", en: "Mango", color: "#FFA000", tastes: ["tropical", "fruity"], uses: ["juice", "smoothie", "mojito"], featured: true },
  { slug: "kiwi", ar: "كيوي", en: "Kiwi", color: "#7CB342", tastes: ["fruity"], uses: ["lemonade", "mojito", "smoothie"], featured: true },
  { slug: "green-apple", ar: "تفاح أخضر", en: "Green Apple", color: "#8BC34A", tastes: ["fruity"], uses: ["mojito", "soda", "smoothie"] },
  { slug: "peach", ar: "خوخ", en: "Peach", color: "#FB8C00", tastes: ["fruity"], uses: ["tea", "smoothie", "yogurt"] },
  { slug: "pineapple", ar: "أناناس", en: "Pineapple", color: "#FDD835", tastes: ["tropical"], uses: ["juice", "smoothie", "mojito"] },
  { slug: "watermelon", ar: "بطيخ", en: "Watermelon", color: "#EF5350", tastes: ["fruity"], uses: ["mojito", "juice", "soda"] },
  { slug: "coconut", ar: "جوز الهند", en: "Coconut", color: "#BCAAA4", tastes: ["tropical", "sweet-creamy"], uses: ["smoothie", "milkshake", "cakes"] },
  { slug: "passion-fruit", ar: "باشن فروت", en: "Passion Fruit", color: "#F9A825", tastes: ["tropical", "fruity"], uses: ["mojito", "lemonade", "cakes"] },
  { slug: "cherry", ar: "كريز", en: "Cherry", color: "#B71C1C", tastes: ["fruity"], uses: ["cakes", "milkshake", "soda"] },
];

export const toppings: P[] = [
  { slug: "chocolate", ar: "شوكولاتة", en: "Chocolate", color: "#4E2A1E", tastes: ["sweet-creamy"], uses: ["iceCream", "waffles", "cakes", "hotChoc"], featured: true },
  { slug: "white-chocolate", ar: "شوكولاتة بيضاء", en: "White Chocolate", color: "#EFE3C8", tastes: ["sweet-creamy"], uses: ["iceCream", "waffles", "frappe"] },
  { slug: "caramel", ar: "كراميل", en: "Caramel", color: "#B8742A", tastes: ["sweet-creamy"], uses: ["coffee", "frappe", "iceCream", "waffles"], featured: true },
  { slug: "strawberry", ar: "فراولة", en: "Strawberry", color: "#E53935", tastes: ["fruity"], uses: ["iceCream", "waffles", "milkshake"] },
  { slug: "blueberry", ar: "توت أزرق", en: "Blueberry", color: "#3949AB", tastes: ["fruity"], uses: ["iceCream", "cakes", "yogurt"] },
  { slug: "pistachio", ar: "فستق", en: "Pistachio", color: "#9CCC65", tastes: ["coffee-nutty"], uses: ["iceCream", "waffles", "cakes", "milkshake"], featured: true },
  { slug: "cookies", ar: "كوكيز", en: "Cookies", color: "#263238", tastes: ["sweet-creamy"], uses: ["milkshake", "iceCream", "waffles"], noteAr: "طعم البسكويت بالكريمة.", noteEn: "Cookies & cream taste." },
  { slug: "cinnamon-biscuit", ar: "بسكويت بالقرفة", en: "Cinnamon Biscuit", color: "#A0522D", tastes: ["sweet-creamy"], uses: ["coffee", "iceCream", "waffles", "cakes"] },
];

export const frappeMix: P[] = [
  { slug: "vanilla", ar: "فانيليا", en: "Vanilla", color: "#F3E5AB", tastes: ["sweet-creamy"], uses: ["frappe", "milkshake"], featured: true },
  { slug: "chocolate", ar: "شوكولاتة", en: "Chocolate", color: "#4E2A1E", tastes: ["sweet-creamy"], uses: ["frappe", "milkshake"] },
  { slug: "coffee", ar: "قهوة", en: "Coffee", color: "#5D4037", tastes: ["coffee-nutty"], uses: ["frappe", "iced"] },
];

/** Every line's products by the line's slug. */
export const products: Record<string, P[]> = { syrups, "pure-sauces": pureSauces, toppings, "frappe-mix": frappeMix };

export const lineCopy: Record<string, { ar: (p: P) => string; en: (p: P) => string; seoAr: (p: P) => string; seoEn: (p: P) => string }> = {
  syrups: {
    ar: (p) => `سيرب ${p.ar} من أدوريو بطعم ${p.ar} واضح، بيتستخدم في إعداد العصائر والمشروبات الباردة والساخنة وتزيين الحلويات.${p.noteAr ? " " + p.noteAr : ""}`,
    en: (p) => `Adurio ${p.en} syrup with a clear ${p.en.toLowerCase()} taste, used in juices, hot and cold drinks, and to decorate desserts.${p.noteEn ? " " + p.noteEn : ""}`,
    seoAr: (p) => `سيرب ${p.ar} | سيرب نكهات للكافيهات`,
    seoEn: (p) => `${p.en} syrup | Flavor syrup for cafés`,
  },
  "pure-sauces": {
    ar: (p) => `صوص ${p.ar} (بيور) من أدوريو بطعم الفاكهة، للعصائر والسموزي والموهيتو وتزيين الحلويات.${p.noteAr ? " " + p.noteAr : ""}`,
    en: (p) => `Adurio ${p.en} pure sauce with real fruit taste, for juices, smoothies, mojitos and dessert decoration.${p.noteEn ? " " + p.noteEn : ""}`,
    seoAr: (p) => `صوص ${p.ar} بيور | صوص فواكه للعصائر`,
    seoEn: (p) => `${p.en} pure sauce | Fruit sauce for juices`,
  },
  toppings: {
    ar: (p) => `صوص توبينج ${p.ar} من أدوريو في زجاجة ضغط سهلة، لتزيين الآيس كريم والوافل والكيك والمشروبات.${p.noteAr ? " " + p.noteAr : ""}`,
    en: (p) => `Adurio ${p.en} topping sauce in an easy squeeze bottle, for ice cream, waffles, cakes and drinks.${p.noteEn ? " " + p.noteEn : ""}`,
    seoAr: (p) => `صوص توبينج ${p.ar} | توبينج للآيس كريم والوافل`,
    seoEn: (p) => `${p.en} topping sauce | For ice cream & waffles`,
  },
  "frappe-mix": {
    ar: (p) => `فرابيه ميكس ${p.ar} من أدوريو لتحضير فرابيه كريمي بسرعة. متوفر في علبة وكيس.`,
    en: (p) => `Adurio ${p.en} frappé mix for a quick, creamy frappé. Available in can and pouch.`,
    seoAr: (p) => `فرابيه ميكس ${p.ar} | فرابيه للكافيهات والبيت`,
    seoEn: (p) => `${p.en} frappé mix | For cafés and home`,
  },
};

export const valueCards = [
  { icon: "drop", titleAr: "نكهات كتير", titleEn: "A wide range of flavors", textAr: "تشكيلة واسعة من النكهات للعصائر والمشروبات الساخنة والباردة والحلويات.", textEn: "Plenty of flavors for juices, hot and cold drinks, and desserts." },
  { icon: "store", titleAr: "للكافيه وللبيت", titleEn: "Made for cafés and home", textAr: "مناسبة للكافيهات والمطاعم ومحلات العصير، ولكل اللي بيحب يعمل مشروباته في البيت.", textEn: "Suits cafés, restaurants and juice bars — and anyone who makes their own drinks at home." },
  { icon: "cup", titleAr: "طعم ثابت", titleEn: "Consistent taste", textAr: "نفس الطعم في كل كوباية، عشان زبونك يرجع لنفس المشروب اللي حبه.", textEn: "The same taste in every cup, so your customers come back for the drink they loved." },
  { icon: "spark", titleAr: "سهلة في الاستخدام", titleEn: "Easy to use", textAr: "ضخة أو رشة وبس. من غير تعقيد ومن غير وقت تحضير طويل.", textEn: "One pump or one drizzle. No complicated prep, no long wait." },
];

export const heroSlides = [
  { titleAr: "تذوق سحر الطبيعة", titleEn: "Moments of Nature", subtitleAr: "سيرب نكهات وصوص فواكه وتوبينج وفرابيه ميكس، لمشروبات وحلويات الكافيه والبيت.", subtitleEn: "Flavor syrups, fruit pure sauces, toppings and frappé mixes for café and home drinks and desserts.", buttonTextAr: "تصفح المنتجات", buttonTextEn: "Browse products", buttonHref: "/products", animated: true },
  { titleAr: "صيفك منعش مع أدوريو", titleEn: "A fresh summer with Adurio", subtitleAr: "موهيتو، ليمونادة، سموزي… كل اللي محتاجه نكهة.", subtitleEn: "Mojitos, lemonades, smoothies — all they need is a flavor.", buttonTextAr: "شوف الوصفات", buttonTextEn: "See recipes", buttonHref: "/recipes", animated: true, bgColor: "#8E2E17" },
  { titleAr: "من غيره الحلو.. مايحلاش", titleEn: "Desserts need a finishing touch", subtitleAr: "صوص توبينج شوكولاتة وكراميل وفستق وأكتر للآيس كريم والوافل.", subtitleEn: "Chocolate, caramel, pistachio and more toppings for ice cream and waffles.", buttonTextAr: "صوص التوبينج", buttonTextEn: "Shop toppings", buttonHref: "/products/toppings", animated: true, bgColor: "#3B2418" },
];

export const faq = [
  { questionAr: "إزاي أطلب منتجات أدوريو؟", questionEn: "How do I order Adurio products?", answerAr: "ضيف المنتجات لقائمة الطلب واملأ بياناتك، وهتفتح رسالة واتساب جاهزة بطلبك. تقدر كمان تكلمنا على التليفون.", answerEn: "Add products to your order list and fill in your details — a ready WhatsApp message with your order opens. You can also call us." },
  { questionAr: "هل في أسعار جملة للكافيهات والمطاعم؟", questionEn: "Do you offer wholesale prices for cafés and restaurants?", answerAr: "أيوه. ابعت طلب من صفحة الجملة وفريقنا هيتواصل معاك بالأسعار.", answerEn: "Yes. Send a request from the wholesale page and our team will contact you with prices." },
  { questionAr: "إيه الفرق بين السيرب وصوص الفواكه؟", questionEn: "What’s the difference between a syrup and a pure sauce?", answerAr: "السيرب سائل خفيف بيدّي نكهة ولون للمشروب. صوص الفواكه (بيور) أتقل وفيه طعم الفاكهة، ومناسب للسموزي والموهيتو وتزيين الحلويات.", answerEn: "A syrup is a light liquid that adds flavor and color to a drink. A pure sauce is thicker with a fruit taste, ideal for smoothies, mojitos and dessert decoration." },
  { questionAr: "بتوصلوا لأنهي محافظات؟", questionEn: "Which governorates do you deliver to?", answerAr: "تواصل معانا على واتساب أو التليفون وهنأكدلك التوصيل لمنطقتك.", answerEn: "Contact us on WhatsApp or by phone and we’ll confirm delivery to your area." },
  { questionAr: "إزاي أحفظ المنتج بعد الفتح؟", questionEn: "How should I store the product after opening?", answerAr: "اتبع تعليمات الحفظ المكتوبة على العبوة.", answerEn: "Follow the storage instructions printed on the label." },
  { questionAr: "هل النكهات فيها كحول؟", questionEn: "Do the flavors contain alcohol?", answerAr: "لأ. كل نكهات أدوريو خالية من الكحول، ومنها الموهيتو والبلو كوراساو والتريبل سك والبينا كولادا.", answerEn: "No. Every Adurio flavor is alcohol-free, including Mojito, Blue Curaçao, Triple Sec and Piña Colada." },
];

const DRAFT_AR = "> **مسودة — راجعها قبل الإطلاق.**\n\n";
const DRAFT_EN = "> **Draft — review before launch.**\n\n";

export const pages = [
  {
    slug: "about", titleAr: "عن أدوريو", titleEn: "About Adurio", isDraft: false,
    bodyAr: "أدوريو علامة مصرية لخامات المشروبات والحلويات.\n\n## منتجاتنا\n\n- **شراب النكهات (سيرب):** لكل أنواع العصائر والمشروبات وتزيين الحلويات.\n- **صوص الفواكه (بيور):** طعم الفاكهة للعصائر والسموزي والموهيتو.\n- **صوص التوبينج:** للآيس كريم والوافل والكيك.\n- **فرابيه ميكس:** فرابيه كريمي بسرعة.\n\n## لمين؟\n\nللكافيهات ومحلات العصير والمطاعم ومحلات الحلويات والآيس كريم والفنادق، ولكل اللي بيحب يعمل مشروباته في البيت.",
    bodyEn: "Adurio is an Egyptian brand of beverage and dessert ingredients.\n\n## Our products\n\n- **Flavor syrups:** for every juice, drink and dessert decoration.\n- **Pure sauces:** real fruit taste for juices, smoothies and mojitos.\n- **Toppings:** for ice cream, waffles and cakes.\n- **Frappé mix:** a creamy frappé in a minute.\n\n## Who is it for?\n\nCafés, juice bars, restaurants, dessert and ice-cream shops, hotels — and anyone who makes drinks at home.",
  },
  { slug: "shipping", titleAr: "الشحن والتوصيل", titleEn: "Shipping & delivery", bodyAr: DRAFT_AR + "بعد ما تبعت طلبك هنتواصل معاك لتأكيد المنتجات والسعر ومعاد ومكان التوصيل.\n\n- مناطق التوصيل: (اكتبها هنا)\n- مدة التوصيل: (اكتبها هنا)\n- مصاريف الشحن: (اكتبها هنا)", bodyEn: DRAFT_EN + "After you send your order we contact you to confirm products, price, delivery time and place.\n\n- Delivery areas: (fill in)\n- Delivery time: (fill in)\n- Shipping fees: (fill in)" },
  { slug: "returns", titleAr: "سياسة الاسترجاع", titleEn: "Returns policy", bodyAr: DRAFT_AR + "لو في مشكلة في طلبك تواصل معانا خلال (عدد الأيام) من الاستلام.\n\n- الحالات اللي ينفع فيها الاسترجاع: (اكتبها هنا)\n- طريقة الاسترجاع: (اكتبها هنا)", bodyEn: DRAFT_EN + "If there is a problem with your order, contact us within (number of days) of delivery.\n\n- When returns are accepted: (fill in)\n- How to return: (fill in)" },
  { slug: "privacy", titleAr: "سياسة الخصوصية", titleEn: "Privacy policy", bodyAr: DRAFT_AR + "بنجمع البيانات اللي بتكتبها في نماذج الطلب والتواصل (الاسم، التليفون، العنوان) عشان ننفذ طلبك ونتواصل معاك. مش بنبيع بياناتك لحد.\n\nبنستخدم إحصائيات زيارات مجمّعة لتحسين الموقع.", bodyEn: DRAFT_EN + "We collect the details you enter in order and contact forms (name, phone, address) to process your order and contact you. We do not sell your data.\n\nWe use aggregated visit statistics to improve the site." },
  { slug: "terms", titleAr: "الشروط والأحكام", titleEn: "Terms & conditions", bodyAr: DRAFT_AR + "(اكتب الشروط والأحكام هنا.)", bodyEn: DRAFT_EN + "(Write the terms and conditions here.)" },
];

export type RecipeSeed = {
  slug: string; kind: "DRINK" | "DESSERT"; titleAr: string; titleEn: string; summaryAr: string; summaryEn: string;
  prepMinutes: number; servings: number; stepsAr: string; stepsEn: string;
  ingredients: { line?: string; product?: string; ar: string; en: string }[];
};

export const recipes: RecipeSeed[] = [
  {
    slug: "blue-curacao-mojito", kind: "DRINK", titleAr: "موهيتو بلو كوراساو", titleEn: "Blue Curaçao mojito", prepMinutes: 5, servings: 1,
    summaryAr: "موهيتو أزرق منعش بالنعناع والليمون، نجم الصيف في أي كافيه.", summaryEn: "A refreshing blue mojito with mint and lime — a summer favorite.",
    ingredients: [
      { line: "syrups", product: "blue-curacao", ar: "30 مل سيرب بلو كوراساو أدوريو", en: "30 ml Adurio Blue Curaçao syrup" },
      { line: "syrups", product: "mojito", ar: "15 مل سيرب موهيتو أدوريو", en: "15 ml Adurio Mojito syrup" },
      { ar: "نص ليمونة مقطعة", en: "Half a lime, cut into wedges" },
      { ar: "6–8 ورقات نعناع", en: "6–8 mint leaves" },
      { ar: "ثلج مجروش", en: "Crushed ice" },
      { ar: "صودا أو مياه فوارة", en: "Soda or sparkling water" },
    ],
    stepsAr: "اهرس الليمون والنعناع في الكوباية.\nضيف سيرب البلو كوراساو وسيرب الموهيتو.\nاملأ الكوباية ثلج مجروش.\nكمّل بالصودا وقلّب بهدوء.\nزيّن بورقة نعناع وشريحة ليمون.",
    stepsEn: "Muddle the lime and mint in the glass.\nAdd the Blue Curaçao and Mojito syrups.\nFill the glass with crushed ice.\nTop up with soda and stir gently.\nGarnish with mint and a lime slice.",
  },
  {
    slug: "strawberry-milkshake", kind: "DRINK", titleAr: "ميلك شيك فراولة", titleEn: "Strawberry milkshake", prepMinutes: 5, servings: 1,
    summaryAr: "ميلك شيك فراولة كريمي في دقايق.", summaryEn: "A creamy strawberry milkshake in minutes.",
    ingredients: [
      { line: "pure-sauces", product: "strawberry", ar: "40 مل صوص فراولة بيور أدوريو", en: "40 ml Adurio Strawberry pure sauce" },
      { line: "toppings", product: "strawberry", ar: "توبينج فراولة أدوريو للتزيين", en: "Adurio Strawberry topping, to decorate" },
      { ar: "200 مل لبن بارد", en: "200 ml cold milk" },
      { ar: "بولتين آيس كريم فانيليا", en: "2 scoops vanilla ice cream" },
    ],
    stepsAr: "زيّن جوانب الكوباية بتوبينج الفراولة.\nاخلط اللبن والآيس كريم وصوص الفراولة في الخلاط.\nصب في الكوباية وقدّم فورًا.",
    stepsEn: "Drizzle strawberry topping inside the glass.\nBlend the milk, ice cream and strawberry pure sauce.\nPour into the glass and serve right away.",
  },
  {
    slug: "caramel-frappe", kind: "DRINK", titleAr: "فرابيه كراميل", titleEn: "Caramel frappé", prepMinutes: 5, servings: 1,
    summaryAr: "فرابيه كريمي بالكراميل للي بيحب الحلو مع القهوة.", summaryEn: "A creamy caramel frappé for coffee lovers with a sweet tooth.",
    ingredients: [
      { line: "frappe-mix", product: "vanilla", ar: "3 معالق فرابيه ميكس فانيليا أدوريو", en: "3 scoops Adurio Vanilla frappé mix" },
      { line: "toppings", product: "caramel", ar: "صوص توبينج كراميل أدوريو", en: "Adurio Caramel topping sauce" },
      { ar: "شوت إسبريسو (اختياري)", en: "1 espresso shot (optional)" },
      { ar: "150 مل لبن", en: "150 ml milk" },
      { ar: "كوباية ثلج", en: "1 cup of ice" },
    ],
    stepsAr: "اخلط الفرابيه ميكس واللبن والثلج والإسبريسو في الخلاط.\nزيّن الكوباية من جوه بصوص الكراميل.\nصب الفرابيه وزيّن برشة كراميل، وكريمة مخفوقة لو حابب.",
    stepsEn: "Blend the frappé mix, milk, ice and espresso.\nDrizzle caramel sauce inside the glass.\nPour the frappé and finish with more caramel, and whipped cream if you like.",
  },
  {
    slug: "kiwi-lemonade", kind: "DRINK", titleAr: "ليمونادة كيوي", titleEn: "Kiwi lemonade", prepMinutes: 5, servings: 1,
    summaryAr: "ليمونادة خضرا منعشة بطعم الكيوي.", summaryEn: "A fresh green lemonade with kiwi.",
    ingredients: [
      { line: "pure-sauces", product: "kiwi", ar: "40 مل صوص كيوي بيور أدوريو", en: "40 ml Adurio Kiwi pure sauce" },
      { line: "syrups", product: "green-mint", ar: "10 مل سيرب نعناع أخضر أدوريو (اختياري)", en: "10 ml Adurio Green Mint syrup (optional)" },
      { ar: "عصير ليمونة", en: "Juice of 1 lemon" },
      { ar: "مياه باردة أو صودا", en: "Cold water or soda" },
      { ar: "ثلج", en: "Ice" },
    ],
    stepsAr: "حط صوص الكيوي وعصير الليمون في الكوباية.\nضيف سيرب النعناع لو حابب.\nضيف الثلج وكمّل بالمياه أو الصودا وقلّب.",
    stepsEn: "Add the kiwi pure sauce and lemon juice to the glass.\nAdd the mint syrup if you like.\nAdd ice, top up with water or soda and stir.",
  },
  {
    slug: "pistachio-ice-cream-sundae", kind: "DESSERT", titleAr: "آيس كريم بتوبينج الفستق", titleEn: "Pistachio ice-cream sundae", prepMinutes: 3, servings: 1,
    summaryAr: "آيس كريم بسيط بلمسة فستق تحلّي اليوم.", summaryEn: "A simple sundae with a pistachio finish.",
    ingredients: [
      { line: "toppings", product: "pistachio", ar: "صوص توبينج فستق أدوريو", en: "Adurio Pistachio topping sauce" },
      { line: "toppings", product: "white-chocolate", ar: "صوص توبينج شوكولاتة بيضاء أدوريو (اختياري)", en: "Adurio White Chocolate topping (optional)" },
      { ar: "3 بولات آيس كريم فانيليا", en: "3 scoops vanilla ice cream" },
      { ar: "فستق مجروش للتزيين", en: "Crushed pistachios to garnish" },
    ],
    stepsAr: "حط الآيس كريم في طبق أو كوباية.\nرش صوص الفستق فوقه.\nضيف خطوط شوكولاتة بيضاء وفستق مجروش.",
    stepsEn: "Scoop the ice cream into a bowl or glass.\nDrizzle pistachio sauce on top.\nAdd white chocolate lines and crushed pistachios.",
  },
  {
    slug: "mango-smoothie", kind: "DRINK", titleAr: "سموزي مانجو", titleEn: "Mango smoothie", prepMinutes: 5, servings: 1,
    summaryAr: "سموزي مانجو تقيل وطعمه استوائي.", summaryEn: "A thick, tropical mango smoothie.",
    ingredients: [
      { line: "pure-sauces", product: "mango", ar: "50 مل صوص مانجو بيور أدوريو", en: "50 ml Adurio Mango pure sauce" },
      { line: "syrups", product: "passion-fruit", ar: "10 مل سيرب باشن فروت أدوريو (اختياري)", en: "10 ml Adurio Passion Fruit syrup (optional)" },
      { ar: "150 مل زبادي أو لبن", en: "150 ml yogurt or milk" },
      { ar: "كوباية ثلج", en: "1 cup of ice" },
    ],
    stepsAr: "اخلط كل المكونات في الخلاط لحد ما تبقى ناعمة.\nصب في كوباية وزيّن بخط صوص مانجو.",
    stepsEn: "Blend everything until smooth.\nPour into a glass and finish with a line of mango sauce.",
  },
];
