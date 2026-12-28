import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { SpilledBottle } from "@/components/brand/SpilledBottle";

export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <section className="relative isolate grid min-h-[80vh] place-items-center overflow-hidden py-16 text-center">
      <div aria-hidden className="page-glow absolute top-1/2 left-1/2 -z-10 aspect-square w-[50rem] max-w-[150vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(235_84_53/.18),transparent_60%)]" />
      <p aria-hidden dir="ltr" className="text-outline pointer-events-none absolute top-1/2 left-1/2 -z-10 -translate-x-1/2 -translate-y-1/2 font-display text-[clamp(12rem,40vw,34rem)] leading-none italic opacity-40 select-none">404</p>
      <div className="container-page">
        <SpilledBottle label={t("spill")} />
        <h1 className="mt-4 text-[clamp(2.4rem,5vw,4rem)]">{t("title")}</h1>
        <p className="mt-3 text-lg text-ink-muted">{t("text")}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/" className="lux-btn">{t("back")}</Link>
          <Link href="/products" className="lux-btn-ghost">{t("search")}</Link>
        </div>
      </div>
    </section>
  );
}
