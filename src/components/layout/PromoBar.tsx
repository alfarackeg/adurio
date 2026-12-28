import type { SiteSettings } from "@/config/site";

/** Top announcement bar. Text and on/off come from site settings (admin). */
export function PromoBar({ promo, locale, href }: { promo: SiteSettings["promo"]; locale: string; href?: string }) {
  const text = locale === "ar" ? promo.text.ar : promo.text.en;
  if (!promo.enabled || !text) return null;
  const link = promo.href || href;
  return (
    <div className="relative z-[45] border-b border-gold/15 bg-(--c-deep) text-gold-soft">
      <p className="container-page py-2 text-center text-xs font-medium tracking-[0.18em] uppercase rtl:tracking-normal rtl:text-sm">
        {link ? (
          <a href={link} target={link.startsWith("http") ? "_blank" : undefined} rel="noopener" className="underline-offset-4 hover:underline">
            {text}
          </a>
        ) : (
          text
        )}
      </p>
    </div>
  );
}
