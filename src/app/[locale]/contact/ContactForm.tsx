"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { submitContact } from "@/lib/public-actions";
import { track } from "@/lib/track";
import { buttonClass } from "@/components/ui/Button";
import { FormField, Honeypot, fieldCls } from "@/components/forms/fields";

export function ContactForm() {
  const t = useTranslations();
  const locale = useLocale();
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [done, setDone] = useState(false);
  if (done) return <p className="rounded-lg border border-line bg-primary-soft p-8 text-center text-lg font-bold" role="status">{t("contact.thanks")}</p>;
  return (
    <form
      noValidate
      className="space-y-4 rounded-lg border border-line bg-surface p-6 shadow-card"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const get = (k: string) => String(fd.get(k) ?? "").trim();
        const errs: Record<string, string> = {};
        if (!get("name")) errs.name = t("common.required");
        if (get("message").length < 5) errs.message = t("common.required");
        if (!get("phone") && !get("email")) errs.phone = t("contact.needPhoneOrEmail");
        setErrors(errs);
        setFormError("");
        if (Object.keys(errs).length) return;
        start(async () => {
          const r = await submitContact({ locale: locale as "ar" | "en", name: get("name"), phone: get("phone"), email: get("email"), message: get("message"), website: get("website") || undefined });
          if (!r.ok) {
            if (r.error === "phone") setErrors({ phone: t("order.invalidPhone") });
            else if (r.error === "contactInfo") setErrors({ phone: t("contact.needPhoneOrEmail") });
            else if (r.fields?.length) setErrors(Object.fromEntries(r.fields.map((f) => [f, t("common.required")])));
            setFormError(r.error === "tooMany" ? t("common.tooMany") : r.error === "server" ? t("common.errorGeneric") : t("order.fixErrors"));
            return;
          }
          track("contact_submit");
          setDone(true);
        });
      }}
    >
      <FormField label={t("order.name")} required error={errors.name}><input name="name" maxLength={100} autoComplete="name" className={fieldCls(!!errors.name)} /></FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label={t("contact.phoneOptional")} error={errors.phone}><input name="phone" type="tel" inputMode="tel" dir="ltr" autoComplete="tel" maxLength={20} className={fieldCls(!!errors.phone)} /></FormField>
        <FormField label={t("contact.email")} error={errors.email}><input name="email" type="email" dir="ltr" autoComplete="email" maxLength={200} className={fieldCls(!!errors.email)} /></FormField>
      </div>
      <FormField label={t("contact.message")} required error={errors.message}><textarea name="message" rows={5} maxLength={5000} className={fieldCls(!!errors.message)} /></FormField>
      <Honeypot />
      {formError && <p className="rounded-md bg-danger/10 p-3 text-sm font-semibold text-danger" role="alert">{formError}</p>}
      <button type="submit" disabled={pending} className={buttonClass("primary", "lg")}>{pending ? t("common.sending") : t("contact.submit")}</button>
    </form>
  );
}
