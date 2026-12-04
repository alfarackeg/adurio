import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getSiteSettings } from "@/lib/settings";
import { loc } from "@/config/site";
import { telLink, whatsappLink } from "@/lib/whatsapp";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { buttonClass } from "@/components/ui/Button";
import { CupIcon, PhoneIcon, StoreIcon, TruckIcon, WhatsAppIcon } from "@/components/ui/icons";
import { WholesaleForm } from "./WholesaleForm";

export async function generateMetadata({ params }: PageProps<"/[locale]/wholesale">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "wholesale" });
  return { title: t("title"), description: t("subtitle"), alternates: { canonical: `/${locale}/wholesale`, languages: { "ar-EG": "/ar/wholesale", en: "/en/wholesale", "x-default": "/ar/wholesale" } } };
}

export default async function WholesalePage({ params }: PageProps<"/[locale]/wholesale">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, settings] = await Promise.all([getTranslations(), getSiteSettings()]);
  const wa = whatsappLink(settings.contact.whatsapp, loc(settings.whatsapp.wholesaleIntro, locale));
  const tel = telLink(settings.contact.phone);
  const points = [{ Icon: StoreIcon, k: "why1" }, { Icon: CupIcon, k: "why2" }, { Icon: TruckIcon, k: "why3" }];
  return (
    <div className="container-page py-8">
      <Breadcrumbs items={[{ label: t("common.home"), href: "/" }, { label: t("wholesale.title") }]} />
      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <h1 className="text-4xl font-black leading-tight sm:text-5xl">{t("wholesale.title")}</h1>
          <p className="mt-4 text-lg text-ink-muted">{t("wholesale.subtitle")}</p>
          <ul className="mt-8 space-y-4">
            {points.map(({ Icon, k }) => (
              <li key={k} className="flex items-center gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-md bg-secondary-soft text-secondary"><Icon className="size-6" /></span>
                <span className="font-bold">{t(`wholesale.${k}`)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            {wa && <a href={wa} target="_blank" rel="noopener" className={buttonClass("whatsapp", "md")}><WhatsAppIcon className="size-5" />{t("common.whatsapp")}</a>}
            {tel && <a href={tel} className={buttonClass("outline", "md")}><PhoneIcon className="size-5" />{t("common.call")}</a>}
          </div>
        </div>
        <WholesaleForm />
      </div>
    </div>
  );
}
