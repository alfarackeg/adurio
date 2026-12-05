import Image from "next/image";
import { clsx } from "clsx";
import type { ImageDTO } from "@/lib/catalog";

/**
 * Product image, or — until a photo is uploaded in the admin — a drawn bottle/can tinted with the flavor color.
 */
export function ProductVisual({
  image, line, color, name, className, sizes = "(min-width: 1024px) 25vw, 50vw", priority,
}: { image: ImageDTO | null; line: string; color: string; name: string; className?: string; sizes?: string; priority?: boolean }) {
  if (image) {
    return (
      <Image
        src={image.url}
        alt={image.alt.ar || name}
        fill
        sizes={sizes}
        priority={priority}
        placeholder={image.blur ? "blur" : "empty"}
        blurDataURL={image.blur ?? undefined}
        className={clsx("object-contain", className)}
        unoptimized={image.url.endsWith(".svg")}
      />
    );
  }
  return <Placeholder line={line} color={color} label={name} className={className} />;
}

/** Until a photo is uploaded: a smoked-glass silhouette of the bottle/can, tinted with the flavour, with a light sweep. */
function Placeholder({ line, color, label, className }: { line: string; color: string; label: string; className?: string }) {
  const id = `g${color.replace(/\W/g, "")}${line.length}`;
  const body =
    line === "frappe-mix"
      ? "M58 40h84a8 8 0 0 1 8 8v138a8 8 0 0 1-8 8H58a8 8 0 0 1-8-8V48a8 8 0 0 1 8-8Z"
      : line === "syrups"
        ? "M88 12h24v20h-2v20c0 6 26 14 26 36v94a10 10 0 0 1-10 10H74a10 10 0 0 1-10-10V88c0-22 26-30 26-36V32h-2Z"
        : line === "toppings"
          ? "M96 6h8l6 24h12v14c10 2 16 10 16 20v118a10 10 0 0 1-10 10H72a10 10 0 0 1-10-10V64c0-10 6-18 16-20V30h12Z"
          : "M94 6h12l4 18v18h6c12 0 20 8 20 18v124a10 10 0 0 1-10 10H74a10 10 0 0 1-10-10V60c0-10 8-18 20-18h6V24Z";
  return (
    <svg viewBox="0 0 200 200" className={clsx("coming-soon absolute inset-0 m-auto h-full w-full", className)} role="img" aria-label={label}>
      <defs>
        <linearGradient id={id} x1="0" x2="1">
          <stop offset="0" stopColor={`color-mix(in oklab, ${color} 45%, #120C08)`} />
          <stop offset=".45" stopColor={`color-mix(in oklab, ${color} 75%, #120C08)`} />
          <stop offset="1" stopColor={`color-mix(in oklab, ${color} 25%, #080504)`} />
        </linearGradient>
        <linearGradient id={`${id}s`} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".35" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}c`}><path d={body} /></clipPath>
      </defs>
      <ellipse cx="100" cy="194" rx="46" ry="5" fill="#000" opacity=".5" />
      <path d={body} fill={`url(#${id})`} />
      <g clipPath={`url(#${id}c)`}>
        <rect className="coming-soon-sweep" x="-60" y="0" width="50" height="200" fill={`url(#${id}s)`} transform="skewX(-18)" />
        <path d="M70 80c3-10 8-16 14-20" stroke="#fff" strokeOpacity=".3" strokeWidth="4" strokeLinecap="round" fill="none" />
      </g>
      <path d={body} fill="none" stroke="#D4A35A" strokeOpacity=".55" strokeWidth="1" />
    </svg>
  );
}
