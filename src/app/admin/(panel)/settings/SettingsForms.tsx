"use client";

import { useState } from "react";
import type { SiteSettings } from "@/config/site";
import { colors as defaults } from "@/theme/tokens";
import { ActionForm, Card, ColorInput, ImageInput, LocalizedInput, TextArea, TextInput } from "@/admin/ui";
import { useAT } from "@/admin/client-i18n";
import { saveSettingsAction } from "@/app/admin/_actions/settings";

const colorLabels: Record<string, string> = {
  primary: "Primary — buttons, links", primaryInk: "Dark — footer, dark sections", primarySoft: "Soft primary background",
  secondary: "Secondary — badges, highlights", secondarySoft: "Soft secondary background", accent: "Accent", accentSoft: "Soft accent background",
  berry: "Berry accent", background: "Page background", surface: "Cards", muted: "Muted sections", ink: "Text", inkMuted: "Secondary text",
  line: "Borders", onPrimary: "Text on dark/primary", whatsapp: "WhatsApp green", whatsappInk: "Text on WhatsApp", danger: "Error", success: "Success",
};
const kebab = (s: string) => s.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);

export function SettingsForms({ settings }: { settings: SiteSettings }) {
  const t = useAT();
  const s = settings;
  const [preview, setPreview] = useState<Record<string, string>>({});
  const setColor = (key: string, v: string) => {
    setPreview((p) => ({ ...p, [key]: v }));
    document.documentElement.style.setProperty(`--brand-${kebab(key)}`, v);
  };

  return (
    <div className="space-y-6">
      <Card title="Brand">
        <ActionForm action={saveSettingsAction}>
          <input type="hidden" name="_group" value="brand" />
          <LocalizedInput label="Brand name" name="name" values={s.brand.name} />
          <LocalizedInput label="Tagline" name="tagline" values={s.brand.tagline} />
          <LocalizedInput label="Heritage line (e.g. Since 1882)" name="since" values={s.brand.since} />
          <div className="grid gap-4 md:grid-cols-2">
            <ImageInput kind="logo" label={`${t("Logo (light background)")} — ${t("Arabic")}`} name="logoLightAr" defaultValue={s.brand.logo.light.ar} aspect="aspect-[3/1]" />
            <ImageInput kind="logo" label={`${t("Logo (light background)")} — ${t("English")}`} name="logoLightEn" defaultValue={s.brand.logo.light.en} aspect="aspect-[3/1]" />
            <ImageInput kind="logo" label={`${t("Logo (dark background)")} — ${t("Arabic")}`} name="logoDarkAr" defaultValue={s.brand.logo.dark.ar} aspect="aspect-[3/1]" dark />
            <ImageInput kind="logo" label={`${t("Logo (dark background)")} — ${t("English")}`} name="logoDarkEn" defaultValue={s.brand.logo.dark.en} aspect="aspect-[3/1]" dark />
            <ImageInput kind="logo" label="Icon mark" name="logoMark" defaultValue={s.brand.logo.mark} aspect="aspect-square" />
            <ImageInput kind="logo" label="Icon mark (dark)" name="logoMarkDark" defaultValue={s.brand.logo.markDark} aspect="aspect-square" dark />
            <ImageInput label="Social share image (1200×630)" name="ogImage" defaultValue={s.brand.ogImage} aspect="aspect-[1200/630]" />
          </div>

          <h3 className="pt-2 font-bold">{t("Colors")}</h3>
          <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(defaults).map(([key, def]) => (
              <div key={key + (preview[key] === undefined ? "" : "")}>
                <ColorInput label={colorLabels[key] ?? key} name={`color_${key}`} defaultValue={(s.brand.colors as Record<string, string>)[key] ?? def} onChange={(v) => setColor(key, v)} />
                <button
                  type="button"
                  className="mt-1 text-xs text-primary"
                  onClick={(e) => {
                    const input = (e.currentTarget.parentElement?.querySelector(`input[name="color_${key}"]`) as HTMLInputElement) ?? null;
                    if (input) {
                      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
                      setter?.call(input, def);
                      input.dispatchEvent(new Event("input", { bubbles: true }));
                    }
                    setColor(key, def);
                  }}
                >
                  {t("Reset to default")} ({def})
                </button>
              </div>
            ))}
          </div>
          <div className="rounded-card border border-line bg-background p-4">
            <p className="mb-3 text-sm font-semibold text-ink-muted">{t("Live preview")}</p>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-pill bg-primary px-5 py-2 font-semibold text-on-primary">Primary</span>
              <span className="rounded-pill bg-secondary px-5 py-2 font-semibold text-white">Secondary</span>
              <span className="rounded-pill border-2 border-primary px-5 py-2 font-semibold text-primary">Outline</span>
              <span className="rounded-pill bg-whatsapp px-5 py-2 font-semibold text-whatsapp-ink">WhatsApp</span>
              <span className="rounded-md bg-primary-ink px-4 py-2 text-on-primary">Footer</span>
              <span className="rounded-md bg-accent-soft px-4 py-2">Accent</span>
              <span className="text-ink">Text</span> <span className="text-ink-muted">Muted text</span>
            </div>
          </div>
        </ActionForm>
      </Card>

      <Card title="Contact">
        <ActionForm action={saveSettingsAction}>
          <input type="hidden" name="_group" value="contact" />
          <div className="grid gap-4 md:grid-cols-2">
            <TextInput label="WhatsApp number" name="whatsapp" defaultValue={s.contact.whatsapp} dir="ltr" inputMode="tel" hint="International format, digits only (e.g. 2010xxxxxxxx)." />
            <TextInput label="Phone (as displayed)" name="phone" defaultValue={s.contact.phone} dir="ltr" inputMode="tel" />
            <TextInput label="Email" name="email" type="email" defaultValue={s.contact.email} dir="ltr" />
          </div>
          <LocalizedInput label="Address" name="address" values={s.contact.address} multiline rows={2} />
          <LocalizedInput label="Working hours" name="hours" values={s.contact.hours} multiline rows={2} />
          <TextArea label="Google Maps embed URL" name="mapEmbedUrl" defaultValue={s.contact.mapEmbedUrl} dir="ltr" rows={2} hint="Google Maps → Share → Embed a map → copy the HTML and paste it here." />
        </ActionForm>
      </Card>

      <Card title="Social links">
        <ActionForm action={saveSettingsAction}>
          <input type="hidden" name="_group" value="social" />
          <div className="grid gap-4 md:grid-cols-2">
            <TextInput label="Facebook" name="facebook" defaultValue={s.social.facebook} dir="ltr" placeholder="https://facebook.com/…" />
            <TextInput label="Instagram" name="instagram" defaultValue={s.social.instagram} dir="ltr" placeholder="https://instagram.com/…" />
            <TextInput label="TikTok" name="tiktok" defaultValue={s.social.tiktok} dir="ltr" placeholder="https://tiktok.com/@…" />
            <TextInput label="YouTube" name="youtube" defaultValue={s.social.youtube} dir="ltr" placeholder="https://youtube.com/@…" />
          </div>
        </ActionForm>
      </Card>

      <Card title="WhatsApp messages">
        <ActionForm action={saveSettingsAction}>
          <input type="hidden" name="_group" value="whatsapp" />
          <LocalizedInput label="General message" name="general" values={s.whatsapp.general} multiline rows={2} />
          <LocalizedInput label="Product message — placeholders: {product} {size} {qty} {url}" name="product" values={s.whatsapp.product} multiline rows={4} />
          <LocalizedInput label="Order intro" name="orderIntro" values={s.whatsapp.orderIntro} multiline rows={2} />
          <LocalizedInput label="Wholesale intro" name="wholesaleIntro" values={s.whatsapp.wholesaleIntro} multiline rows={2} />
        </ActionForm>
      </Card>

      <Card title="Orders page">
        <ActionForm action={saveSettingsAction}>
          <input type="hidden" name="_group" value="orders" />
          <LocalizedInput label="Order page note (delivery areas, minimum order…)" name="note" values={s.orders.note} multiline rows={3} />
          <LocalizedInput label="Currency" name="currency" values={s.orders.currency} />
        </ActionForm>
      </Card>

      <Card title="SEO">
        <ActionForm action={saveSettingsAction}>
          <input type="hidden" name="_group" value="seo" />
          <LocalizedInput label="Default SEO title" name="title" values={s.seo.title} />
          <LocalizedInput label="Default SEO description" name="description" values={s.seo.description} multiline rows={3} />
        </ActionForm>
      </Card>

      <Card title="Tracking">
        <ActionForm action={saveSettingsAction}>
          <input type="hidden" name="_group" value="tracking" />
          <div className="grid gap-4 md:grid-cols-2">
            <TextInput label="Meta Pixel ID" name="metaPixelId" defaultValue={s.tracking.metaPixelId} dir="ltr" inputMode="numeric" />
            <TextInput label="TikTok Pixel ID" name="tiktokPixelId" defaultValue={s.tracking.tiktokPixelId} dir="ltr" />
            <TextInput label="Google Analytics ID (G-…)" name="gaId" defaultValue={s.tracking.gaId} dir="ltr" />
            <TextInput label="Google Search Console verification code" name="gscVerification" defaultValue={s.tracking.gscVerification} dir="ltr" />
          </div>
        </ActionForm>
      </Card>
    </div>
  );
}
