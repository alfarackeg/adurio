"use client";

import { useRef, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { submitWholesale } from "@/lib/public-actions";
import { useNavData } from "@/components/layout/NavData";
import { useOrderList } from "@/lib/order-list";
import { attribution, track } from "@/lib/track";
import { Link } from "@/i18n/navigation";
import { governorates } from "@/data/governorates";
import { WhatsAppIcon } from "@/components/ui/icons";
import { FormField, Honeypot, fieldCls, useFocusError } from "@/components/forms/fields";

const TYPES = ["cafe", "restaurant", "juice", "dessert", "hotel", "distributor", "other"] as const;

export function WholesaleForm() {
  const t = useTranslations();
  const locale = useLocale();
  const list = useOrderList();
  const { lines } = useNavData();
  const wanted = useRef<HTMLTextAreaElement>(null);
  /** The visitor's order list as text, so a café does not type the flavours again. */
  const fillFromList = () => {
    const say = (v?: { ar: string; en: string }) => (v ? (locale === "ar" ? v.ar : v.en) || v.ar : "");
    if (wanted.current) wanted.current.value = list.map((i) => `${say(i.name)} - ${lines.find((l) => l.slug === i.line)?.name ?? ""}${i.size ? ` (${say(i.size)})` : ""} × ${i.qty}`).join("\n").slice(0, 1000);
  };
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const form = useFocusError(errors);
  const [formError, setFormError] = useState("");
  const [done, setDone] = useState<{ ref: string; waUrl?: string } | null>(null);

  if (done) {
    return (
      <div className="lux-form p-10 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full border border-gold/50 text-3xl text-gold shadow-[0_0_40px_-8px_rgb(var(--gleam)/.7)]">✓</span>
        <h2 className="mt-4 text-2xl font-black">{t("wholesale.thanksTitle")}</h2>
        <p className="mt-3 text-ink-muted">{t("wholesale.thanksText", { ref: done.ref })}</p>
        <p className="mt-4 inline-block rounded-xl border border-gold/30 bg-gold/10 px-4 py-2 font-mono font-bold text-gold-soft" dir="ltr">{done.ref}</p>
        {done.waUrl && <div className="mt-6"><a href={done.waUrl} target="_blank" rel="noopener" className="lux-btn"><WhatsAppIcon className="size-5" />{t("order.openWhatsApp")}</a></div>}
      </div>
    );
  }

  return (
    <form
      ref={form}
      noValidate
      className="lux-form space-y-5 p-6 sm:p-8"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const get = (k: string) => String(fd.get(k) ?? "").trim();
        const errs: Record<string, string> = {};
        for (const k of ["businessName", "businessType", "governorate", "contactPerson", "phone"]) if (!get(k)) errs[k] = t("common.required");
        setErrors(errs);
        setFormError("");
        if (Object.keys(errs).length) return;
        start(async () => {
          const r = await submitWholesale({
            locale: locale as "ar" | "en", businessName: get("businessName"), businessType: get("businessType"), governorate: get("governorate"),
            contactPerson: get("contactPerson"), phone: get("phone"), productsOfInterest: get("productsOfInterest"), monthlyQuantity: get("monthlyQuantity"),
            notes: get("notes"), utm: attribution().utm, website: get("website") || undefined,
          });
          if (!r.ok) {
            if (r.error === "phone") setErrors({ phone: t("order.invalidPhone") });
            else if (r.fields?.length) setErrors(Object.fromEntries(r.fields.map((f) => [f, t(f === "phone" ? "order.invalidPhone" : "common.required")])));
            setFormError(r.error === "tooMany" ? t("common.tooMany") : r.error === "server" ? t("common.errorGeneric") : t("order.fixErrors"));
            return;
          }
          track("wholesale_submit");
          setDone({ ref: r.ref!, waUrl: r.waUrl });
        });
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label={t("wholesale.businessName")} required error={errors.businessName}><input name="businessName" maxLength={150} autoComplete="organization" className={fieldCls(!!errors.businessName)} /></FormField>
        <FormField label={t("wholesale.businessType")} required error={errors.businessType}>
          <select name="businessType" defaultValue="" className={fieldCls(!!errors.businessType)}>
            <option value="" disabled>—</option>
            {TYPES.map((k) => <option key={k} value={t(`wholesale.types.${k}`)}>{t(`wholesale.types.${k}`)}</option>)}
          </select>
        </FormField>
        <FormField label={t("wholesale.contactPerson")} required error={errors.contactPerson}><input name="contactPerson" maxLength={100} autoComplete="name" className={fieldCls(!!errors.contactPerson)} /></FormField>
        <FormField label={t("order.phone")} required hint={t("order.phoneHint")} error={errors.phone}><input name="phone" type="tel" inputMode="tel" dir="ltr" autoComplete="tel" maxLength={20} className={fieldCls(!!errors.phone)} placeholder="01xxxxxxxxx" /></FormField>
        <FormField label={t("order.governorate")} required error={errors.governorate}>
          <select name="governorate" defaultValue="" className={fieldCls(!!errors.governorate)}>
            <option value="" disabled>{t("order.chooseGovernorate")}</option>
            {governorates.map((g) => <option key={g.value} value={g.value}>{locale === "ar" ? g.ar : g.en}</option>)}
          </select>
        </FormField>
        <FormField label={t("wholesale.monthlyQuantity")}><input name="monthlyQuantity" maxLength={200} className={fieldCls()} /></FormField>
      </div>
      <div>
        <FormField label={t("wholesale.productsOfInterest")}><textarea ref={wanted} name="productsOfInterest" rows={3} maxLength={1000} className={fieldCls()} /></FormField>
        {list.length > 0
          ? <button type="button" onClick={fillFromList} className="mt-2 min-h-11 cursor-pointer text-sm font-semibold text-gold hover:text-gold-soft">{t("wholesale.fromList", { count: list.length })}</button>
          : <Link href="/quick-order" className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-gold hover:text-gold-soft">{t("wholesale.pickFromList")}</Link>}
      </div>
      <FormField label={t("order.notes")}><textarea name="notes" rows={3} maxLength={2000} className={fieldCls()} /></FormField>
      <Honeypot />
      {formError && <p className="rounded-md bg-danger/10 p-3 text-sm font-semibold text-danger" role="alert">{formError}</p>}
      <button type="submit" disabled={pending} className="lux-btn w-full justify-center disabled:opacity-60 sm:w-auto">{pending ? t("common.sending") : t("wholesale.submit")}</button>
    </form>
  );
}
