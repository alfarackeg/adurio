import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { readSettingsFromDb } from "@/lib/settings";
import { HOME_SECTIONS } from "@/lib/catalog";
import { getAT } from "@/admin/i18n";
import { PageHeader } from "@/admin/PageHeader";
import { HomeEditor } from "./HomeEditor";

export const metadata = { title: "Homepage" };

export default async function HomeAdminPage() {
  await requireAdmin();
  const t = await getAT();
  const [sections, slides, cards, tiers, videos, social, settings] = await Promise.all([
    db.homeSection.findMany({ orderBy: { sortOrder: "asc" } }),
    db.heroSlide.findMany({ orderBy: { sortOrder: "asc" } }),
    db.valueCard.findMany({ orderBy: { sortOrder: "asc" } }),
    db.bundleTier.findMany({ orderBy: { minItems: "asc" } }),
    db.video.findMany({ orderBy: { sortOrder: "asc" } }),
    db.socialImage.findMany({ orderBy: { sortOrder: "asc" } }),
    readSettingsFromDb(),
  ]);
  const known = new Map(sections.map((s) => [s.key, s]));
  const allSections = [
    ...sections.filter((s) => (HOME_SECTIONS as readonly string[]).includes(s.key)),
    ...HOME_SECTIONS.filter((k) => !known.has(k)).map((key) => ({ key, enabled: true, sortOrder: 99 })),
  ].map((s) => ({ id: s.key, enabled: s.enabled }));
  return (
    <div className="max-w-5xl">
      <PageHeader title={t("Homepage")} />
      <HomeEditor sections={allSections} slides={slides} cards={cards} tiers={tiers} videos={videos} social={social} promo={settings.promo} homeText={settings.homeText} />
    </div>
  );
}
