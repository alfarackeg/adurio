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

function Placeholder({ line, color, label, className }: { line: string; color: string; label: string; className?: string }) {
  const id = `g${color.replace(/\W/g, "")}${line.length}`;
  const short = label.length > 14 ? `${label.slice(0, 13)}…` : label;
  const shape =
    line === "frappe-mix" ? (
      <>
        <rect x="58" y="40" width="84" height="150" rx="14" fill={`url(#${id})`} />
        <rect x="58" y="40" width="84" height="16" rx="8" fill="#000" opacity=".12" />
        <rect x="58" y="174" width="84" height="16" rx="8" fill="#000" opacity=".12" />
        <rect x="66" y="92" width="68" height="44" rx="8" fill="#fff" opacity=".92" />
      </>
    ) : line === "syrups" ? (
      <>
        <rect x="88" y="14" width="24" height="16" rx="3" fill="#1f1a17" opacity=".85" />
        <path d="M90 30h20v22c0 6 24 14 24 34v96a10 10 0 0 1-10 10H76a10 10 0 0 1-10-10V86c0-20 24-28 24-34Z" fill={`url(#${id})`} />
        <rect x="72" y="104" width="56" height="50" rx="6" fill="#fff" opacity=".92" />
      </>
    ) : (
      <>
        <path d="M94 8h12l4 18H90Z" fill="#1f1a17" opacity=".85" />
        <rect x="84" y="24" width="32" height="18" rx="4" fill="#1f1a17" opacity=".75" />
        <path d="M76 42h48c10 0 16 8 16 18v124a10 10 0 0 1-10 10H70a10 10 0 0 1-10-10V60c0-10 6-18 16-18Z" fill={`url(#${id})`} />
        <rect x="68" y="100" width="64" height="50" rx="8" fill="#fff" opacity=".92" />
      </>
    );
  const labelY = line === "frappe-mix" ? 118 : line === "syrups" ? 133 : 129;
  return (
    <svg viewBox="0 0 200 200" className={clsx("absolute inset-0 m-auto h-full w-full", className)} role="img" aria-label={label}>
      <defs>
        <linearGradient id={id} x1="0" x2="1">
          <stop offset="0" stopColor={color} />
          <stop offset=".35" stopColor={`color-mix(in oklab, ${color} 70%, white)`} />
          <stop offset="1" stopColor={`color-mix(in oklab, ${color} 75%, black)`} />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="194" rx="48" ry="5" fill="#000" opacity=".08" />
      {shape}
      <text x="100" y={labelY} textAnchor="middle" fontSize="11" fontWeight="700"
        {...(short.length > 7 ? { textLength: line === "syrups" ? 48 : 56, lengthAdjust: "spacingAndGlyphs" } : {})} fill="#1f1a17" style={{ fontFamily: "var(--font-alexandria), var(--font-outfit), sans-serif" }}>
        {short}
      </text>
    </svg>
  );
}
