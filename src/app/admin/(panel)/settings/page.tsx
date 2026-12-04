import { requireAdmin } from "@/lib/auth";
import { readSettingsFromDb } from "@/lib/settings";
import { getAT } from "@/admin/i18n";
import { PageHeader } from "@/admin/PageHeader";
import { SettingsForms } from "./SettingsForms";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  await requireAdmin({ role: "OWNER" });
  const t = await getAT();
  const settings = await readSettingsFromDb();
  return (
    <div className="max-w-5xl">
      <PageHeader title={t("Brand & settings")} />
      <SettingsForms settings={settings} />
    </div>
  );
}
