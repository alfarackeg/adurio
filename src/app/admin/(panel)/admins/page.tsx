import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAT } from "@/admin/i18n";
import { PageHeader } from "@/admin/PageHeader";
import { AdminsEditor } from "./AdminsEditor";

export const metadata = { title: "Admins" };

export default async function AdminsPage() {
  const me = await requireAdmin({ role: "OWNER" });
  const t = await getAT();
  const admins = await db.adminUser.findMany({ orderBy: { createdAt: "asc" }, select: { id: true, email: true, name: true, role: true, active: true, lastLoginAt: true, mustChangePassword: true } });
  return (
    <div className="max-w-4xl">
      <PageHeader title={t("Admins")} description={t("Owner: everything. Editor: content and products only.")} />
      <AdminsEditor me={me.id} admins={admins.map((a) => ({ ...a, lastLoginAt: a.lastLoginAt?.toLocaleString("en-GB", { timeZone: "Africa/Cairo" }) ?? null }))} />
    </div>
  );
}
