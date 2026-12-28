"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { clsx } from "clsx";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import type { ImageDTO } from "@/lib/catalog";
import { ProductVisual } from "./ProductVisual";

/**
 * Product stage: the bottle floats on a plinth lit in its flavour colour, with a turning gold ring.
 * Follows the pointer with a gentle 3D tilt.
 */
export function ProductGallery({ images, line, color, name, locale }: { images: ImageDTO[]; line: string; color: string; name: string; locale: string }) {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  const img = images[i] ?? null;
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 120, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 120, damping: 18 });
  const lifestyle = img?.kind === "LIFESTYLE";

  return (
    <div>
      <div
        className="relative aspect-square overflow-hidden rounded-[2rem] [perspective:1200px]"
        style={{ background: `radial-gradient(60% 55% at 50% 62%, color-mix(in oklab, ${color} var(--pool-60), transparent), transparent 72%), radial-gradient(circle at 50% 120%, color-mix(in oklab, ${color} var(--pool-35), var(--color-background)), var(--color-background) 70%)`, boxShadow: "0 0 0 1px rgb(var(--gleam) / .16) inset" }}
        onPointerMove={(e) => {
          if (reduce) return;
          const r = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width - 0.5);
          my.set((e.clientY - r.top) / r.height - 0.5);
        }}
        onPointerLeave={() => { mx.set(0); my.set(0); }}
      >
        {!lifestyle && (
          <>
            <div aria-hidden className="absolute top-1/2 left-1/2 aspect-square w-[82%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/20 motion-safe:animate-[spin_50s_linear_infinite]">
              <span className="absolute top-1/2 -left-1 size-2 rounded-full bg-gold shadow-[0_0_18px_4px_rgb(var(--gleam)/.6)]" />
            </div>
            <div aria-hidden className="absolute top-1/2 left-1/2 aspect-square w-[60%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/5" />
            <span aria-hidden className="absolute inset-x-[22%] bottom-[9%] h-8 rounded-[100%] bg-[radial-gradient(closest-side,rgb(var(--shade)/.75),transparent)]" />
          </>
        )}

        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={img?.id ?? "none"}
            className={clsx("absolute", lifestyle ? "inset-0" : "inset-[9%] bottom-[11%]")}
            initial={reduce ? false : { opacity: 0, scale: 0.85, filter: "blur(12px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
            exit={{ opacity: 0, scale: 1.05, filter: "blur(12px)", transition: { duration: 0.3 } }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            style={lifestyle || reduce ? undefined : { rotateX: rx, rotateY: ry }}
          >
            {lifestyle ? (
              <Image src={img.url} alt={(locale === "ar" ? img.alt.ar : img.alt.en) || name} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover"
                placeholder={img.blur ? "blur" : "empty"} blurDataURL={img.blur ?? undefined} />
            ) : (
              <div className="float-y relative size-full" style={{ "--float": "-14px", "--float-t": `${5}s` } as CSSProperties}>
                <ProductVisual image={img} line={line} color={color} name={name} priority sizes="(min-width: 1024px) 45vw, 90vw" />
              </div>
            )}
          </motion.div>
        </AnimatePresence>

      </div>
      {images.length > 1 && (
        <ul className="mt-4 flex gap-3 overflow-x-auto pb-1">
          {images.map((im, k) => (
            <li key={im.id}>
              <button type="button" onClick={() => setI(k)} aria-label={`${name} ${k + 1}`} aria-current={k === i}
                className={clsx("relative size-20 overflow-hidden rounded-2xl border transition", k === i ? "border-gold shadow-[0_0_24px_-6px_rgb(var(--gleam)/.7)]" : "border-white/10 opacity-70 hover:opacity-100")}
                style={{ background: `radial-gradient(circle at 50% 70%, color-mix(in oklab, ${color} var(--pool-45), transparent), var(--c-mix) 75%)` }}>
                <Image src={im.url} alt="" fill sizes="80px" className={im.kind === "LIFESTYLE" ? "object-cover" : "object-contain p-1.5"} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
