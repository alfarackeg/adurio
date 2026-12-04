"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { clsx } from "clsx";
import { buttonClass } from "@/components/ui/Button";
import { subscribe } from "@/lib/public-actions";

/** Newsletter / offers signup. Saves the phone or email to the Subscriber table. */
export function NewsletterForm({ source = "footer", tone = "dark" }: { source?: string; tone?: "dark" | "light" }) {
  const t = useTranslations();
  const locale = useLocale();
  const [state, setState] = useState<"idle" | "ok" | "invalid" | "error">("idle");
  const [pending, start] = useTransition();
  if (state === "ok") return <p className="mt-3 text-sm font-semibold" role="status">{t("newsletter.thanks")} ✓</p>;
  return (
    <form
      className="mt-3"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        start(async () => {
          const r = await subscribe({ contact: String(fd.get("contact")), website: String(fd.get("website") ?? ""), locale, source });
          setState(r.ok ? "ok" : r.error === "invalid" ? "invalid" : "error");
        });
      }}
    >
      <div className="flex gap-2">
        <input
          required
          name="contact"
          inputMode="email"
          autoComplete="email"
          placeholder={t("footer.newsletterPlaceholder")}
          aria-label={t("footer.newsletterPlaceholder")}
          className={clsx("h-11 w-full min-w-0 flex-1 rounded-pill px-4 text-ink outline-none placeholder:text-ink-muted", tone === "dark" ? "bg-surface" : "border border-line bg-surface")}
        />
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
        <button type="submit" disabled={pending} className={buttonClass(tone === "dark" ? "secondary" : "primary", "md")}>
          {pending ? t("common.sending") : t("footer.subscribe")}
        </button>
      </div>
      {state === "invalid" && <p className="mt-2 text-sm font-semibold text-secondary" role="alert">{t("newsletter.invalid")}</p>}
      {state === "error" && <p className="mt-2 text-sm font-semibold text-secondary" role="alert">{t("common.errorGeneric")}</p>}
    </form>
  );
}
