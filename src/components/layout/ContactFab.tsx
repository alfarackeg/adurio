import { getTranslations } from "next-intl/server";
import { PhoneIcon, WhatsAppIcon } from "@/components/ui/icons";

/**
 * Floating WhatsApp button (desktop/tablet) + sticky bottom bar with Call / WhatsApp (mobile).
 * Each part is hidden when its number is not set in site settings.
 */
export async function ContactFab({ whatsappHref, telHref }: { whatsappHref: string; telHref: string }) {
  const t = await getTranslations("common");
  if (!whatsappHref && !telHref) return null;
  return (
    <>
      {whatsappHref && (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener"
          aria-label={t("orderWhatsApp")}
          className="group fixed end-6 bottom-6 z-30 hidden size-15 place-items-center rounded-pill border border-gold/50 bg-background/95 text-whatsapp shadow-[0_18px_40px_-12px_rgb(var(--shade)/.9),0_0_30px_-6px_rgb(37_211_102/.45)] transition-transform duration-500 hover:scale-110 hover:rotate-[-8deg] md:grid"
        >
          <span className="absolute -inset-1 animate-ping rounded-pill border border-whatsapp/40 motion-reduce:hidden" aria-hidden />
          <WhatsAppIcon className="relative size-7" />
        </a>
      )}
      <div className="contact-bar fixed inset-x-0 bottom-0 z-30 grid grid-flow-col gap-2 border-t border-gold/20 bg-background/[0.97] p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden">
        {telHref && (
          <a href={telHref} className="flex h-12 items-center justify-center gap-2 rounded-pill border border-gold/50 font-semibold text-ink">
            <PhoneIcon className="size-5" />
            {t("call")}
          </a>
        )}
        {whatsappHref && (
          <a href={whatsappHref} target="_blank" rel="noopener" className="flex h-12 items-center justify-center gap-2 rounded-pill bg-primary font-semibold text-on-primary shadow-[0_10px_30px_-10px_rgb(235_84_53/.8)]">
            <WhatsAppIcon className="size-5" />
            {t("whatsapp")}
          </a>
        )}
      </div>
      {/* Spacer so the mobile bar never covers the footer */}
      <div className="h-20 bg-(--c-deep) md:hidden" aria-hidden />
    </>
  );
}
