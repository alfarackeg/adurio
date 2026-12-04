import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { StoreIcon } from "@/components/ui/icons";

export async function WholesaleBand() {
  const t = await getTranslations();
  return (
    <section className="container-page mt-20">
      <Reveal>
        <div className="flex flex-col items-center gap-6 rounded-lg bg-secondary-soft p-8 text-center md:flex-row md:p-12 md:text-start">
          <span className="grid size-16 shrink-0 place-items-center rounded-pill bg-secondary text-ink">
            <StoreIcon className="size-8" />
          </span>
          <div className="flex-1">
            <h2 className="text-2xl font-black sm:text-3xl">{t("home.wholesaleTitle")}</h2>
            <p className="mt-2 max-w-2xl text-ink-muted">{t("home.wholesaleText")}</p>
          </div>
          <ButtonLink href="/wholesale" size="lg">{t("common.wholesaleCta")}</ButtonLink>
        </div>
      </Reveal>
    </section>
  );
}
