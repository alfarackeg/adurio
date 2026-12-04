"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { buttonClass } from "@/components/ui/Button";

/**
 * Newsletter / "offers on WhatsApp" signup.
 * Phase 3 connects this to the Subscriber table; until then it only confirms locally.
 */
export function NewsletterForm() {
  const t = useTranslations();
  const [sent, setSent] = useState(false);
  if (sent) return <p className="mt-3 text-sm font-semibold">{t("common.comingSoon")} ✓</p>;
  return (
    <form
      className="mt-3 flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
    >
      <input
        required
        name="contact"
        inputMode="email"
        placeholder={t("footer.newsletterPlaceholder")}
        aria-label={t("footer.newsletterPlaceholder")}
        className="h-11 w-full min-w-0 flex-1 rounded-pill bg-surface px-4 text-ink outline-none placeholder:text-ink-muted"
      />
      <button type="submit" className={buttonClass("secondary", "md")}>
        {t("footer.subscribe")}
      </button>
    </form>
  );
}
