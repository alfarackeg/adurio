import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/Button";
import { SpilledBottle } from "@/components/brand/SpilledBottle";

export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <section className="container-page grid min-h-[70vh] place-items-center py-16 text-center">
      <div>
        <SpilledBottle label={t("spill")} />
        <p className="mt-2 text-6xl font-black text-primary sm:text-7xl" dir="ltr">404</p>
        <h1 className="mt-3 text-2xl font-bold sm:text-3xl">{t("title")}</h1>
        <p className="mt-2 text-ink-muted">{t("text")}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/">{t("back")}</ButtonLink>
          <ButtonLink href="/products" variant="outline">{t("search")}</ButtonLink>
        </div>
      </div>
    </section>
  );
}
