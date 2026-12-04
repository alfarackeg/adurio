import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/ui/Reveal";
import { CupIcon, DropIcon, SparkIcon, StoreIcon } from "@/components/ui/icons";

/** Four value cards. Text becomes admin-editable in phase 5; no numeric claims. */
export async function WhyAdurio() {
  const t = await getTranslations("home");
  const cards = [
    { Icon: DropIcon, title: t("why1Title"), text: t("why1Text"), tone: "bg-primary-soft text-primary" },
    { Icon: StoreIcon, title: t("why2Title"), text: t("why2Text"), tone: "bg-secondary-soft text-secondary" },
    { Icon: CupIcon, title: t("why3Title"), text: t("why3Text"), tone: "bg-accent-soft text-primary-ink" },
    { Icon: SparkIcon, title: t("why4Title"), text: t("why4Text"), tone: "bg-muted text-berry" },
  ];
  return (
    <section className="container-page mt-20">
      <Reveal>
        <h2 className="text-center text-3xl font-black sm:text-4xl">{t("whyTitle")}</h2>
      </Reveal>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ Icon, title, text, tone }, i) => (
          <Reveal key={title} delay={i * 0.08}>
            <div className="h-full rounded-card border border-line bg-surface p-6 transition-shadow hover:shadow-card">
              <span className={`grid size-12 place-items-center rounded-md ${tone}`}>
                <Icon className="size-6" />
              </span>
              <h3 className="mt-4 text-lg font-bold">{title}</h3>
              <p className="mt-2 leading-relaxed text-ink-muted">{text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
