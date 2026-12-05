/** Helpers to read FormData safely in server actions. */
export const str = (fd: FormData, k: string, max = 5000) => String(fd.get(k) ?? "").trim().slice(0, max);
export const optStr = (fd: FormData, k: string) => str(fd, k) || null;
export const bool = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "true";
export const int = (fd: FormData, k: string): number | null => {
  const v = str(fd, k);
  if (!v) return null;
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) ? n : null;
};
/** Price: accepts Arabic-Indic digits and commas. Empty → null. */
export const price = (v: unknown): number | null => {
  const s = String(v ?? "")
    .trim()
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[,٬\s]/g, "")
    .replace("٫", ".");
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
};
export const color = (fd: FormData, k: string, fallback = "#EB5435") => {
  const v = str(fd, k);
  return /^#[0-9a-fA-F]{6}$/.test(v) ? v : fallback;
};
export const loc = (fd: FormData, base: string, max = 5000) => ({ [`${base}Ar`]: str(fd, `${base}Ar`, max), [`${base}En`]: str(fd, `${base}En`, max) });
export const locObj = (fd: FormData, base: string, max = 5000) => ({ ar: str(fd, `${base}Ar`, max), en: str(fd, `${base}En`, max) });
export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
export const url = (fd: FormData, k: string) => {
  const v = str(fd, k, 2000);
  return v && /^(https?:\/\/|\/)/i.test(v) ? v : "";
};
