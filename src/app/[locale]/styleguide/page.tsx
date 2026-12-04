import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { colors, fonts, radius } from "@/theme/tokens";
import { contrast } from "@/theme/contrast";
import { Button } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/icons";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function StyleguidePage({ params }: PageProps<"/[locale]/styleguide">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("styleguide");
  const swatches = Object.entries(colors) as [keyof typeof colors, string][];
  const logos = ["logo-ar.svg", "logo-en.svg", "logo-mark.svg", "logo-ar-dark.svg", "logo-en-dark.svg", "logo-mark-dark.svg"];

  return (
    <div className="container-page py-12">
      <h1 className="text-4xl font-black">{t("title")}</h1>
      <p className="mt-2 max-w-2xl text-ink-muted">{t("intro")}</p>

      <h2 className="mt-12 mb-4 text-2xl font-bold">{t("colors")}</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {swatches.map(([name, hex]) => {
          const onWhite = contrast(hex, "#FFFFFF");
          const onInk = contrast(hex, colors.ink);
          return (
            <div key={name} className="overflow-hidden rounded-card border border-line bg-surface">
              <div className="h-20" style={{ background: hex }} />
              <div className="p-3 text-sm" dir="ltr">
                <p className="font-bold">{name}</p>
                <p className="font-mono text-ink-muted">{hex}</p>
                <p className="mt-1 text-xs text-ink-muted">
                  vs white {onWhite.toFixed(1)}:1 {onWhite >= 4.5 ? "✓" : onWhite >= 3 ? "(large)" : "✗"} · vs ink {onInk.toFixed(1)}:1
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <h2 className="mt-12 mb-4 text-2xl font-bold">{t("typography")}</h2>
      <div className="space-y-3 rounded-card border border-line bg-surface p-6">
        <p className="text-sm text-ink-muted" dir="ltr">Arabic: {fonts.arabic} · English: {fonts.latin}</p>
        <p className="text-5xl font-black">تذوق سحر الطبيعة</p>
        <p className="font-latin text-5xl font-black" dir="ltr">Moments of Nature</p>
        <p className="text-3xl font-bold">من غيره الحلو.. مايحلاش</p>
        <p className="text-xl font-semibold">صيفك منعش مع أدوريو</p>
        <p className="max-w-2xl leading-relaxed">يتم استخدامها في إعداد جميع أنواع العصائر والمشروبات وتزيين الحلويات.</p>
        <p className="font-latin max-w-2xl leading-relaxed" dir="ltr">Flavor syrups, fruit pure sauces, toppings and frappé mixes for cafés and home.</p>
      </div>

      <h2 className="mt-12 mb-4 text-2xl font-bold">{t("buttons")}</h2>
      <div className="flex flex-wrap items-center gap-3 rounded-card border border-line bg-surface p-6">
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="whatsapp"><WhatsAppIcon className="size-4" /> WhatsApp</Button>
        <span className="rounded-pill bg-primary-ink p-2"><Button variant="light">Light</Button></span>
      </div>
      <p className="mt-3 text-sm text-ink-muted" dir="ltr">
        Radii: {Object.entries(radius).map(([k, v]) => `${k} ${v}`).join(" · ")}
      </p>

      <h2 className="mt-12 mb-4 text-2xl font-bold">{t("logos")}</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        {logos.map((file) => (
          <div key={file} className={`grid h-40 place-items-center rounded-card border border-line p-6 ${file.includes("dark") ? "bg-primary-ink" : "bg-surface"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/brand/${file}`} alt={file} className="max-h-24 max-w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
