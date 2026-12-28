/**
 * Syrup in one cup, from Feras's own use of Adurio syrups (2026-12-29): 5 ml, or 2 ml of each when a drink mixes two or more.
 * More makes the drink far too sweet. A recipe that already uses less keeps its amount.
 */
export const SYRUP_ALONE = 5;
export const SYRUP_MIXED = 2;

const ML = /^(\d+(?:\.\d+)?) (?=ml |مل )/;

/** An ingredient line with its syrup brought down to the right amount; `syrups` is how many syrups the recipe uses. */
export function syrupDose(text: string, syrups: number, servings = 1): string {
  const most = (syrups > 1 ? SYRUP_MIXED : SYRUP_ALONE) * Math.max(1, servings);
  const now = ML.exec(text);
  return now && Number(now[1]) > most ? text.replace(ML, `${most} `) : text;
}
