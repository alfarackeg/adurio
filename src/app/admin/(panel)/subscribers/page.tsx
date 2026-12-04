import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAT } from "@/admin/i18n";
import { PageHeader } from "@/admin/PageHeader";
import { btn } from "@/admin/styles";
import { DeleteSubscriber } from "./DeleteSubscriber";

export const metadata = { title: "Subscribers" };

export default async function SubscribersPage() {
  await requireAdmin();
  const t = await getAT();
  const subs = await db.subscriber.findMany({ orderBy: { createdAt: "desc" }, take: 1000 });
  return (
    <div className="max-w-5xl">
      <PageHeader title={t("Subscribers")} description={`${subs.length}`} actions={<a href={"/api/admin/export?type=subscribers"} download className={btn("outline")}>{t("Export CSV")}</a>} />
      {subs.length === 0 ? <p className="text-sm text-ink-muted">{t("No items yet.")}</p> : (
        <div className="overflow-x-auto rounded-card border border-line bg-surface">
          <table className="w-full min-w-[40rem] text-sm">
            <thead className="bg-muted text-xs text-ink-muted"><tr><th className="p-2 text-start">{t("Name")}</th><th className="p-2 text-start">{t("Phone")}</th><th className="p-2 text-start">{t("Email")}</th><th className="p-2 text-start">{t("Source")}</th><th className="p-2 text-start">{t("Subscribed")}</th><th /></tr></thead>
            <tbody>
              {subs.map((s) => (
                <tr key={s.id} className="border-t border-line">
                  <td className="p-2">{s.name || "—"}</td>
                  <td className="p-2" dir="ltr">{s.phone || "—"}</td>
                  <td className="p-2" dir="ltr">{s.email || "—"}</td>
                  <td className="p-2">{s.source}</td>
                  <td className="p-2 text-xs text-ink-muted">{s.createdAt.toLocaleString("en-GB", { timeZone: "Africa/Cairo" })}</td>
                  <td className="p-2"><DeleteSubscriber id={s.id} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
