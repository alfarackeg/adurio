import { getTranslations, setRequestLocale } from "next-intl/server";
import { Hero } from "@/components/home/Hero";
import { LineTiles } from "@/components/home/LineTiles";
import { FlavorMarquee } from "@/components/home/FlavorMarquee";
import { WhyAdurio } from "@/components/home/WhyAdurio";
import { WholesaleBand } from "@/components/home/WholesaleBand";

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  return (
    <>
      <Hero />
      <LineTiles />
      <FlavorMarquee />
      <WhyAdurio />
      <WholesaleBand />
      <p className="container-page mt-12 text-center text-sm text-ink-muted">{t("placeholderNote")}</p>
    </>
  );
}
