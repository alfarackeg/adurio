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
          className="group fixed end-5 bottom-5 z-30 hidden size-14 place-items-center rounded-pill bg-whatsapp text-white shadow-pop transition-transform hover:scale-105 md:grid"
        >
          <span className="absolute inset-0 animate-ping rounded-pill bg-whatsapp opacity-30 motion-reduce:hidden" aria-hidden />
          <WhatsAppIcon className="relative size-7" />
        </a>
      )}
      <div className="fixed inset-x-0 bottom-0 z-30 grid grid-flow-col gap-2 border-t border-line bg-surface/95 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
        {telHref && (
          <a href={telHref} className="flex h-12 items-center justify-center gap-2 rounded-pill border-2 border-primary font-semibold text-primary">
            <PhoneIcon className="size-5" />
            {t("call")}
          </a>
        )}
        {whatsappHref && (
          <a href={whatsappHref} target="_blank" rel="noopener" className="flex h-12 items-center justify-center gap-2 rounded-pill bg-whatsapp font-semibold text-whatsapp-ink">
            <WhatsAppIcon className="size-5" />
            {t("whatsapp")}
          </a>
        )}
      </div>
      {/* Spacer so the mobile bar never covers the footer */}
      <div className="h-16 md:hidden" aria-hidden />
    </>
  );
}
