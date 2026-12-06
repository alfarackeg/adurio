"use client";

import Image from "next/image";
import { useState } from "react";
import { clsx } from "clsx";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import type { ImageDTO } from "@/lib/catalog";
import { Fruit, type FruitKind } from "@/components/luxe/Fruit";
import { ProductVisual } from "./ProductVisual";

const SPOTS = [
  { x: 14, y: 22, s: 58, r: -18 }, { x: 86, y: 18, s: 66, r: 16 }, { x: 8, y: 72, s: 42, r: 28 }, { x: 90, y: 70, s: 50, r: -10 },
];

/**
 * Product stage: the bottle floats on a plinth lit in its flavour colour, with a turning gold ring,
 * a mirrored reflection and its fruit drifting around it. Follows the pointer with a gentle 3D tilt.
 */
export function ProductGallery({ images, line, color, name, locale, fruits = [] }: { images: ImageDTO[]; line: string; color: string; name: string; locale: string; fruits?: FruitKind[] }) {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  const img = images[i] ?? null;
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 120, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 120, damping: 18 });
  const fx = useSpring(useTransform(mx, [-0.5, 0.5], [-24, 24]), { stiffness: 80, damping: 16 });
  const fy = useSpring(useTransform(my, [-0.5, 0.5], [-18, 18]), { stiffness: 80, damping: 16 });
  const lifestyle = img?.kind === "LIFESTYLE";

  return (
    <div>
      <div
        className="relative aspect-square overflow-hidden rounded-[2rem] [perspective:1200px]"
        style={{ background: `radial-gradient(60% 55% at 50% 62%, color-mix(in oklab, ${color} 60%, transparent), transparent 72%), radial-gradient(circle at 50% 120%, color-mix(in oklab, ${color} 35%, #0D0907), #0D0907 70%)`, boxShadow: "0 0 0 1px rgb(212 163 90 / .16) inset" }}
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
            <motion.div aria-hidden className="absolute top-1/2 left-1/2 aspect-square w-[82%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/20"
              animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 50, repeat: Infinity, ease: "linear" }}>
              <span className="absolute top-1/2 -left-1 size-2 rounded-full bg-gold shadow-[0_0_18px_4px_rgb(212_163_90/.6)]" />
            </motion.div>
            <div aria-hidden className="absolute top-1/2 left-1/2 aspect-square w-[60%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/5" />
            <span aria-hidden className="absolute inset-x-[22%] bottom-[9%] h-8 rounded-[100%] bg-black/60 blur-xl" />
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
              <motion.div className="relative size-full" animate={reduce ? undefined : { y: [0, -14, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}>
                <ProductVisual image={img} line={line} color={color} name={name} priority sizes="(min-width: 1024px) 45vw, 90vw" />
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>

        {!lifestyle && fruits.slice(0, SPOTS.length).map((f, k) => {
          const s = SPOTS[k];
          return (
            <motion.div key={`${f}-${k}`} aria-hidden className="absolute z-10 -translate-x-1/2 -translate-y-1/2" style={{ left: `${s.x}%`, top: `${s.y}%`, x: fx, y: fy }}
              initial={reduce ? false : { scale: 0, opacity: 0, rotate: -120 }} animate={{ scale: 1, opacity: 1, rotate: s.r }}
              transition={{ delay: 0.5 + k * 0.1, type: "spring", stiffness: 110, damping: 11 }}>
              <motion.div className="drop-shadow-[0_14px_14px_rgba(0,0,0,0.5)]" animate={reduce ? undefined : { y: [0, -10, 0], rotate: [0, 10, 0] }} transition={{ duration: 3.6 + k * 0.7, repeat: Infinity, ease: "easeInOut" }}>
                <Fruit kind={f} size={s.s} color={color} />
              </motion.div>
            </motion.div>
          );
        })}
      </div>
      {images.length > 1 && (
        <ul className="mt-4 flex gap-3 overflow-x-auto pb-1">
          {images.map((im, k) => (
            <li key={im.id}>
              <button type="button" onClick={() => setI(k)} aria-label={`${name} ${k + 1}`} aria-current={k === i}
                className={clsx("relative size-20 overflow-hidden rounded-2xl border transition", k === i ? "border-gold shadow-[0_0_24px_-6px_rgb(212_163_90/.7)]" : "border-white/10 opacity-70 hover:opacity-100")}
                style={{ background: `radial-gradient(circle at 50% 70%, color-mix(in oklab, ${color} 45%, transparent), #120C08 75%)` }}>
                <Image src={im.url} alt="" fill sizes="80px" className={im.kind === "LIFESTYLE" ? "object-cover" : "object-contain p-1.5"} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
