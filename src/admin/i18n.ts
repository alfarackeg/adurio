import "server-only";
import { cookies } from "next/headers";
import { adminAr } from "./i18n-dict";

export type AdminLocale = "ar" | "en";
export const ADMIN_LANG_COOKIE = "adurio_admin_lang";

export async function getAdminLocale(): Promise<AdminLocale> {
  return (await cookies()).get(ADMIN_LANG_COOKIE)?.value === "en" ? "en" : "ar";
}

export function makeT(locale: AdminLocale) {
  return (key: string) => (locale === "ar" ? adminAr[key] ?? key : key);
}

export async function getAT() {
  return makeT(await getAdminLocale());
}
