/** Arabic counts from 11 up take the singular: 10 معالق but 30 معلقة. */
const SINGULAR: Record<string, string> = { "معالق": "معلقة", "بولات": "بولة", "ورقات": "ورقة", "أوراق": "ورقة", "كوبايات": "كوباية", "شرايح": "شريحة", "مكعبات": "مكعب" };
const LEAD = /^(\d+(?:\.\d+)?)(?:\s*[–-]\s*(\d+(?:\.\d+)?))?\s+/;

const tidy = (n: number) => String(Math.round(n * 100) / 100);

/**
 * Multiplies the amount an ingredient line starts with ("30 ml …", "6–8 mint leaves").
 * A line without a leading number is returned as it is with `whole: false`, so the page can say "× 10" beside it instead of guessing.
 */
export function scaleIngredient(text: string, by: number): { text: string; whole: boolean } {
  const m = LEAD.exec(text);
  if (by === 1) return { text, whole: true };
  if (!m) return { text, whole: false };
  let rest = text.slice(m[0].length);
  const from = Number(m[1]) * by;
  const to = m[2] ? Number(m[2]) * by : null;
  const top = to ?? from;
  const range = (d = 1) => (to == null ? tidy(from / d) : `${tidy(from / d)}–${tidy(to / d)}`);
  const ml = /^(مل|ml)(?=\s|$)/i.exec(rest);
  if (ml && top >= 1000) return { text: `${range(1000)} ${ml[1] === "مل" ? "لتر" : "L"}${rest.slice(ml[0].length)}`, whole: true };
  const noun = rest.split(/\s/, 1)[0];
  if (top > 10 && SINGULAR[noun]) rest = SINGULAR[noun] + rest.slice(noun.length);
  if (top > 1) rest = rest.replace(/^((?:\w+ )?)(cup|shot|scoop|slice|pump|spoon)\b/, "$1$2s");
  return { text: `${range()} ${rest}`, whole: true };
}
