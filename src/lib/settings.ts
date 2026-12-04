import "server-only";
import { defaultSettings, type SiteSettings } from "@/config/site";

/**
 * Single entry point for brand/contact/social settings.
 * Phase 3 will merge the `SiteSetting` rows from the database over these defaults.
 */
export async function getSiteSettings(): Promise<SiteSettings> {
  return defaultSettings();
}
