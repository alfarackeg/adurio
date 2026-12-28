import type { Localized } from "@/config/site";

const OVERLAY = process.env.VERCEL_ENV !== "production";

/**
 * Texts saved with the old founding year show the new one (Feras, 2026-12-28: 2019). Previews share the live database, so there the text
 * is corrected on the way out; the first production deployment corrects the database itself (fixYear in prisma/seed.ts).
 */
export const newYear = (s: string) => (OVERLAY ? s.replaceAll("1882", "2019").replaceAll("١٨٨٢", "٢٠١٩") : s);

/** The year named in the heritage line ("Since 2019"), so it is changed in one place in the admin. */
export const foundingYear = (since: Localized) => /\d{4}/.exec(`${since.en} ${since.ar}`)?.[0] ?? "2019";
