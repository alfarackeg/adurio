import { setAdminLangAction } from "@/app/admin/actions";
import { getAdminLocale } from "./i18n";

export async function LangSwitch({ className }: { className?: string }) {
  const locale = await getAdminLocale();
  const next = locale === "ar" ? "en" : "ar";
  return (
    <form action={setAdminLangAction} className={className}>
      <input type="hidden" name="lang" value={next} />
      <button type="submit" lang={next} className="h-9 rounded-md border border-line px-3 text-sm font-bold hover:bg-muted">
        {next === "en" ? "EN" : "ع"}
      </button>
    </form>
  );
}
