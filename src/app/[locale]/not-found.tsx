import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/Button";

export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <section className="container-page grid min-h-[60vh] place-items-center py-20 text-center">
      <div>
        <p className="text-7xl font-black text-primary">404</p>
        <h1 className="mt-4 text-2xl font-bold sm:text-3xl">{t("title")}</h1>
        <p className="mt-2 text-ink-muted">{t("text")}</p>
        <ButtonLink href="/" className="mt-8">{t("back")}</ButtonLink>
      </div>
    </section>
  );
}
