/**
 * How much one cup of a drink comes to, added up from its measured ingredients to the nearest 10 ml, so the syrup amount can be read against the cup.
 * Null when an ingredient that fills the cup has no measure in ml (ice cream, "top up with soda"), or when nothing is measured.
 */
export function cupVolume(ingredients: { text: { en: string }; product: unknown }[], servings: number): { ml: number; ice: boolean } | null {
  let ml = 0;
  let ice = false;
  let drink = false;
  for (const { text: { en }, product } of ingredients) {
    const measure = /^(\d+(?:\.\d+)?) ml /.exec(en);
    const shots = /^(\d+) espresso shot/.exec(en);
    if (measure) ml += Number(measure[1]);
    else if (shots) ml += Number(shots[1]) * 30;
    else if (/\bice\b(?! cream)/i.test(en)) ice = true;
    else if (!product && /soda|water|milk|juice|cream|yogurt|tea\b|coffee|lemonade|cola|tonic/i.test(en) && !/whipped|optional|decorate/i.test(en)) return null;
    if (!product && (measure || shots)) drink = true;
  }
  return drink ? { ml: Math.round(ml / servings / 10) * 10, ice } : null;
}
