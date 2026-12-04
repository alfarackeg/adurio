"use client";

import Image from "next/image";
import { useState } from "react";
import { clsx } from "clsx";
import type { ImageDTO } from "@/lib/catalog";
import { ProductVisual } from "./ProductVisual";

export function ProductGallery({ images, line, color, name, locale }: { images: ImageDTO[]; line: string; color: string; name: string; locale: string }) {
  const [i, setI] = useState(0);
  const img = images[i] ?? null;
  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-lg" style={{ background: `radial-gradient(circle at 50% 55%, color-mix(in oklab, ${color} 28%, white) 0%, color-mix(in oklab, ${color} 8%, white) 72%)` }}>
        <div className={clsx("absolute", img?.kind === "LIFESTYLE" ? "inset-0" : "inset-6 sm:inset-10")}>
          {img?.kind === "LIFESTYLE" ? (
            <Image src={img.url} alt={(locale === "ar" ? img.alt.ar : img.alt.en) || name} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover"
              placeholder={img.blur ? "blur" : "empty"} blurDataURL={img.blur ?? undefined} />
          ) : (
            <ProductVisual image={img} line={line} color={color} name={name} priority sizes="(min-width: 1024px) 45vw, 90vw" />
          )}
        </div>
      </div>
      {images.length > 1 && (
        <ul className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((im, k) => (
            <li key={im.id}>
              <button type="button" onClick={() => setI(k)} aria-label={`${name} ${k + 1}`} aria-current={k === i}
                className={clsx("relative size-18 overflow-hidden rounded-md border-2 bg-muted", k === i ? "border-primary" : "border-transparent hover:border-line")}>
                <Image src={im.url} alt="" fill sizes="72px" className={im.kind === "LIFESTYLE" ? "object-cover" : "object-contain p-1"} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
