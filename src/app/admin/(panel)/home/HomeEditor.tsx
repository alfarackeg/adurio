"use client";

import { useState } from "react";
import type { SiteSettings } from "@/config/site";
import { ActionForm, Card, LocalizedInput, SortableList, TextInput, Toggle } from "@/admin/ui";
import { CollectionEditor } from "@/admin/CollectionEditor";
import { useAT } from "@/admin/client-i18n";
import { saveSettingsAction } from "@/app/admin/_actions/settings";
import { reorderSections, setSectionEnabled } from "@/app/admin/_actions/home";

type Row = { id: string } & Record<string, unknown>;

const sectionNames: Record<string, [string, string]> = {
  hero: ["سلايدر الهيرو", "Hero slider"], story: ["قصتنا (منذ ١٨٨٢)", "Our story (Since 1882)"], showcase: ["عرض النكهات", "Flavour showcase"], lines: ["خطوط المنتجات", "Product lines"], marquee: ["شريط النكهات", "Flavor marquee"],
  bestSellers: ["الأكثر طلبًا", "Best sellers"], kit: ["جهّز طقم الكافيه", "Build your café kit"], why: ["ليه أدوريو", "Why Adurio"],
  video: ["الفيديوهات", "Videos"], recipes: ["الوصفات", "Recipes"], wholesale: ["شريط الجملة", "Wholesale band"],
  reviews: ["آراء العملاء", "Reviews"], social: ["شريط إنستجرام", "Instagram strip"], newsletter: ["الاشتراك في العروض", "Newsletter"],
};

const textFields: [string, string, boolean?][] = [
  ["storyTitle", "Our story (Since 1882)", true], ["storyText", "Our story (Since 1882)", true], ["showcaseTitle", "Flavour showcase"], ["showcaseSubtitle", "Flavour showcase", true],
  ["linesTitle", "Product lines"], ["linesSubtitle", "Product lines", true], ["bestSellersTitle", "Best sellers"], ["kitTitle", "Build your café kit"],
  ["kitText", "Build your café kit", true], ["whyTitle", "Why Adurio"], ["videoTitle", "Videos"], ["recipesTitle", "Recipes"],
  ["wholesaleTitle", "Wholesale band"], ["wholesaleText", "Wholesale band", true], ["reviewsTitle", "Reviews"], ["socialTitle", "Instagram strip"],
  ["newsletterTitle", "Newsletter"], ["newsletterText", "Newsletter", true], ["aboutBlurb", "Footer"],
];

export function HomeEditor({ sections, slides, cards, tiers, videos, social, promo, homeText }: {
  sections: { id: string; enabled: boolean }[]; slides: Row[]; cards: Row[]; tiers: Row[]; videos: Row[]; social: Row[];
  promo: SiteSettings["promo"]; homeText: SiteSettings["homeText"];
}) {
  const t = useAT();
  const ar = t("Save") === "حفظ";
  const [enabled, setEnabled] = useState(() => Object.fromEntries(sections.map((s) => [s.id, s.enabled])));
  return (
    <div className="space-y-6">
      <Card title="Sections">
        <p className="mb-3 text-sm text-ink-muted">{t("Turn sections on/off and drag to reorder.")}</p>
        <SortableList
          items={sections}
          onReorder={async (ids) => { await reorderSections(ids); }}
          render={(s) => (
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <span className="font-semibold">{sectionNames[s.id]?.[ar ? 0 : 1] ?? s.id}</span>
              <input
                type="checkbox"
                className="size-5 accent-[var(--color-primary)]"
                checked={enabled[s.id] ?? true}
                onChange={async (e) => {
                  const v = e.target.checked;
                  setEnabled((p) => ({ ...p, [s.id]: v }));
                  await setSectionEnabled(s.id, v);
                }}
              />
            </label>
          )}
        />
      </Card>

      <Card title="Promo bar">
        <ActionForm action={saveSettingsAction}>
          <input type="hidden" name="_group" value="promo" />
          <Toggle label="Show promo bar" name="enabled" defaultChecked={promo.enabled} />
          <LocalizedInput label="Promo text" name="text" values={promo.text} />
          <TextInput label="Promo link (optional — defaults to WhatsApp)" name="href" defaultValue={promo.href} dir="ltr" />
        </ActionForm>
      </Card>

      <Card title="Hero slides"><CollectionEditor collection="heroSlides" items={slides} /></Card>
      <Card title="Why Adurio cards"><CollectionEditor collection="valueCards" items={cards} /></Card>
      <Card title="Bundle discount tiers"><CollectionEditor collection="bundleTiers" items={tiers} /></Card>
      <Card title="Videos & reels"><CollectionEditor collection="videos" items={videos} /></Card>
      <Card title="Instagram strip"><CollectionEditor collection="socialImages" items={social} /></Card>

      <Card title="Section texts">
        <ActionForm action={saveSettingsAction}>
          <input type="hidden" name="_group" value="homeText" />
          {textFields.map(([key, section, multi]) => (
            <LocalizedInput
              key={key}
              label={`${sectionNames[Object.keys(sectionNames).find((k) => sectionNames[k][1] === section) ?? ""]?.[ar ? 0 : 1] ?? section} — ${key}`}
              name={key}
              values={homeText[key as keyof typeof homeText]}
              multiline={multi}
              rows={2}
            />
          ))}
        </ActionForm>
      </Card>
    </div>
  );
}
