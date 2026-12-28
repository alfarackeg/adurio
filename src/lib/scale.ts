/** Arabic counts from 11 up take the singular: 10 معالق but 30 معلقة. */
const SINGULAR: Record<string, string> = { "معالق": "معلقة", "بولات": "بولة", "ورقات": "ورقة", "أوراق": "ورقة", "كوبايات": "كوباية", "شرايح": "شريحة", "مكعبات": "مكعب", "ليمونات": "ليمونة", "قطع": "قطعة", "موزات": "موزة" };
/** Amounts written as a word: read as the number they stand for, with the noun that follows a count of 3 to 10. */
const WORDS: [RegExp, string][] = [
  [/^بولتين(?=\s)/, "2 بولات"], [/^بولة(?=\s)/, "1 بولات"], [/^كوبايتين(?=\s)/, "2 كوبايات"], [/^كوباية(?=\s)/, "1 كوبايات"],
  [/^قطعة(?=\s)/, "1 قطع"], [/^نص موزة(?=\s|$)/, "0.5 موزة"], [/^موزة(?=\s|$)/, "1 موزات"], [/^معلقة(?=\s)/, "1 معالق"], [/^شوت(?=\s)/, "1 شوت"], [/^نص ليمونة(?=\s|$)/, "0.5 ليمونة"], [/^عصير نص ليمونة(?=\s|$)/, "عصير 0.5 ليمونة"], [/^عصير ليمونة(?=\s|$)/, "عصير 1 ليمونة"],
  [/^Juice of half an? (lime|lemon)\b/i, "Juice of 0.5 $1"], [/^Half an? (lime|lemon|banana)\b/i, "0.5 $1"],
];
const JUICE = /^(عصير|Juice of) (?=\d)/;
const LEAD = /^(\d+(?:\.\d+)?)(?:\s*[–-]\s*(\d+(?:\.\d+)?))?\s+/;

const tidy = (n: number) => String(Math.round(n * 100) / 100);

/**
 * Multiplies the amount an ingredient line starts with ("30 ml …", "6–8 mint leaves").
 * A line without a leading number is returned as it is with `whole: false`, so the page can say "× 10" beside it instead of guessing.
 */
export function scaleIngredient(text: string, by: number): { text: string; whole: boolean } {
  if (by === 1) return { text, whole: true };
  const word = WORDS.find(([re]) => re.test(text));
  if (word) text = text.replace(word[0], word[1]);
  const juice = JUICE.exec(text)?.[0] ?? "";
  text = text.slice(juice.length);
  const m = LEAD.exec(text);
  if (!m) return { text: juice + text, whole: false };
  let rest = text.slice(m[0].length);
  const from = Number(m[1]) * by;
  const to = m[2] ? Number(m[2]) * by : null;
  const top = to ?? from;
  const range = (d = 1) => (to == null ? tidy(from / d) : `${tidy(from / d)}–${tidy(to / d)}`);
  const ml = /^(مل|ml)(?=\s|$)/i.exec(rest);
  if (ml && top >= 1000) return { text: `${range(1000)} ${ml[1] === "مل" ? "لتر" : "L"}${rest.slice(ml[0].length)}`, whole: true };
  const noun = rest.split(/\s/, 1)[0];
  if (Number.isInteger(top) && top > 2 && top <= 10 && noun === "ليمونة") rest = "ليمونات" + rest.slice(noun.length);
  if (Number.isInteger(top) && top > 2 && top <= 10 && noun === "موزة") rest = "موزات" + rest.slice(noun.length);
  if (top > 10 && SINGULAR[noun]) rest = SINGULAR[noun] + rest.slice(noun.length);
  if (top > 1) rest = rest.replace(/^((?!ml )(?:\w+ )?)(cup|shot|scoop|slice|pump|spoon|lemon|lime|waffle|banana)\b(?! piece)/, "$1$2s");
  return { text: `${juice}${range()} ${rest}`, whole: true };
}
