import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAT } from "@/admin/i18n";
import { PageHeader } from "@/admin/PageHeader";

export const metadata = { title: "Activity" };

export default async function ActivityPage() {
  await requireAdmin({ role: "OWNER" });
  const t = await getAT();
  const logs = await db.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 300 });
  return (
    <div className="max-w-5xl">
      <PageHeader title={t("Activity log")} />
      <div className="overflow-x-auto rounded-card border border-line bg-surface">
        <table className="w-full min-w-[40rem] text-sm">
          <thead className="bg-muted text-xs text-ink-muted"><tr><th className="p-2 text-start">{t("When")}</th><th className="p-2 text-start">{t("Who")}</th><th className="p-2 text-start">{t("Action")}</th><th className="p-2 text-start">{t("What")}</th></tr></thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id} className="border-t border-line">
                <td className="p-2 text-xs whitespace-nowrap text-ink-muted" dir="ltr">{l.createdAt.toLocaleString("en-GB", { timeZone: "Africa/Cairo" })}</td>
                <td className="p-2" dir="ltr">{l.adminEmail}</td>
                <td className="p-2 font-mono text-xs" dir="ltr">{l.entity} · {l.action}</td>
                <td className="p-2">{l.summary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
