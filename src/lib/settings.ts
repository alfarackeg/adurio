import "server-only";
import { unstable_cache } from "next/cache";
import { defaultSettings, type SettingsGroup, type SiteSettings } from "@/config/site";
import { db } from "./db";
import { CONTENT_TAG } from "./cache";

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);

/** Deep merge: saved values win, missing keys fall back to defaults. */
export function mergeDeep<T>(base: T, over: unknown): T {
  if (!isObj(base) || !isObj(over)) return (over === undefined || over === null ? base : (over as T));
  const out: Obj = { ...(base as Obj) };
  for (const [k, v] of Object.entries(over)) out[k] = k in out ? mergeDeep(out[k], v) : v;
  return out as T;
}

export async function readSettingsFromDb(): Promise<SiteSettings> {
  const base = defaultSettings();
  try {
    const rows = await db.siteSetting.findMany();
    for (const row of rows) {
      const key = row.key as SettingsGroup;
      if (key in base) (base as Obj)[key] = mergeDeep(base[key], row.value);
    }
  } catch (e) {
    // Database not reachable (e.g. first build without DATABASE_URL): fall back to defaults.
    console.warn("[settings] using defaults:", (e as Error).message);
  }
  return base;
}

export const getSiteSettings = unstable_cache(readSettingsFromDb, ["site-settings", process.env.VERCEL_DEPLOYMENT_ID || process.env.VERCEL_GIT_COMMIT_SHA || `local-${process.pid}`], { tags: [CONTENT_TAG], revalidate: 3600 });
