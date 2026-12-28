import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAT } from "@/admin/i18n";
import { LangSwitch } from "@/admin/LangSwitch";
import { Sidebar } from "@/admin/Sidebar";
import { logoutAction } from "../actions";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin({ allowPasswordChange: true });
  const t = await getAT();
  const [orders, wholesale, messages] = await Promise.all([
    db.order.count({ where: { status: "NEW" } }),
    db.wholesaleRequest.count({ where: { status: "NEW" } }),
    db.contactMessage.count({ where: { status: "NEW" } }),
  ]);
  const items = [
    { href: "/admin", label: t("Overview"), icon: "chart" },
    { href: "/admin/inbox", label: t("Inbox"), icon: "inbox", badge: orders + wholesale + messages },
    { href: "/admin/products", label: t("Products"), icon: "box" },
    { href: "/admin/products/prices", label: t("Bulk prices"), icon: "tag" },
    { href: "/admin/categories", label: t("Categories"), icon: "grid" },
    { href: "/admin/home", label: t("Homepage"), icon: "home" },
    { href: "/admin/recipes", label: t("Recipes"), icon: "cup" },
    { href: "/admin/blog", label: t("Blog"), icon: "pen" },
    { href: "/admin/reviews", label: t("Reviews"), icon: "star" },
    { href: "/admin/pages", label: t("Pages & FAQ"), icon: "file" },
    { href: "/admin/subscribers", label: t("Subscribers"), icon: "users" },
    ...(admin.role === "OWNER"
      ? [
          { href: "/admin/settings", label: t("Brand & settings"), icon: "brush" },
          { href: "/admin/admins", label: t("Admins"), icon: "shield" },
          { href: "/admin/activity", label: t("Activity log"), icon: "list" },
        ]
      : []),
  ];
  return (
    <div className="lg:flex">
      <Sidebar
        items={items}
        locked={admin.mustChangePassword}
        footer={
          <div className="space-y-3 border-t border-line p-4 text-sm">
            <Link href="/admin/account" className="block truncate font-semibold hover:text-primary">
              {admin.name || admin.email}
              <span className="block text-xs font-normal text-ink-muted">{t(admin.role === "OWNER" ? "Owner" : "Editor")} · {t("My account")}</span>
            </Link>
            <div className="flex items-center gap-2">
              <LangSwitch />
              <a href="/ar" target="_blank" className="h-9 rounded-md border border-line px-3 leading-9 font-semibold hover:bg-muted">{t("View site")}</a>
              <form action={logoutAction}>
                <button className="h-9 rounded-md px-3 font-semibold text-danger hover:bg-danger/10">{t("Log out")}</button>
              </form>
            </div>
          </div>
        }
      />
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
