import { requireAdmin } from "@/lib/auth";
import { getAT } from "@/admin/i18n";
import { PageHeader } from "@/admin/PageHeader";
import { AccountForm } from "./AccountForm";

export const metadata = { title: "Account" };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ force?: string }> }) {
  const admin = await requireAdmin({ allowPasswordChange: true });
  const t = await getAT();
  const { force } = await searchParams;
  return (
    <div className="max-w-xl">
      <PageHeader title={t("My account")} description={admin.email} />
      {(force || admin.mustChangePassword) && (
        <p className="mb-4 rounded-md bg-secondary-soft p-3 text-sm font-semibold">{t("Please set a new password before continuing.")}</p>
      )}
      <AccountForm name={admin.name} />
    </div>
  );
}
