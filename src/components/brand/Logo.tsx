import Image from "next/image";
import { clsx } from "clsx";
import type { SiteSettings } from "@/config/site";

type Props = {
  logo: SiteSettings["brand"]["logo"];
  locale: string;
  tone?: "light" | "dark";
  alt: string;
  className?: string;
  priority?: boolean;
};

/**
 * Renders the logo file configured in site settings (placeholder SVG for now).
 * Uploading a new logo in the admin changes the path — no code change needed.
 */
export function Logo({ logo, locale, tone = "light", alt, className, priority }: Props) {
  const set = tone === "dark" ? logo.dark : logo.light;
  const src = locale === "ar" ? set.ar : set.en;
  return (
    <Image
      src={src}
      alt={alt}
      width={240}
      height={80}
      priority={priority}
      unoptimized={src.endsWith(".svg")}
      data-white-logo={(tone === "dark" && src.startsWith("/brand/")) || undefined}
      className={clsx("h-auto w-auto object-contain", className)}
    />
  );
}
