import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getAT } from "@/admin/i18n";
import { LoginForm } from "./LoginForm";
import { LangSwitch } from "@/admin/LangSwitch";

export default async function LoginPage() {
  if (await getSession()) redirect("/admin");
  const t = await getAT();
  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <div className="w-full max-w-sm rounded-card border border-line bg-surface p-6 shadow-card sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-mark.svg" alt="" className="size-10" />
          <LangSwitch />
        </div>
        <h1 className="mb-6 text-2xl font-black">{t("Admin login")}</h1>
        <LoginForm />
      </div>
    </main>
  );
}
