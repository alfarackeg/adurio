"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { clsx } from "clsx";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import type { ImageDTO } from "@/lib/catalog";
import { Fruit, type FruitKind } from "@/components/luxe/Fruit";
import { useEco } from "@/components/luxe/useEco";
import { ProductVisual } from "./ProductVisual";

const SPOTS = [
  { x: 14, y: 22, s: 78, r: -18 }, { x: 86, y: 18, s: 90, r: 16 }, { x: 8, y: 72, s: 56, r: 28 }, { x: 90, y: 70, s: 68, r: -10 },
  { x: 23, y: 47, s: 46, r: 40 }, { x: 77, y: 44, s: 42, r: -34 },
];

/**
 * Product stage: the bottle floats on a plinth lit in its flavour colour, with a turning gold ring,
 * and its ingredients drifting around it. They fly out from behind the bottle when the page opens (.burst-* in globals.css).
 * Follows the pointer with a gentle 3D tilt.
 */
export function ProductGallery({ images, line, color, name, locale, fruits = [] }: { images: ImageDTO[]; line: string; color: string; name: string; locale: string; fruits?: FruitKind[] }) {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const [burst, setBurst] = useState(false);
  const { watch } = useEco();
  const img = images[i] ?? null;
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 120, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 120, damping: 18 });
  const fx = useSpring(useTransform(mx, [-0.5, 0.5], [-24, 24]), { stiffness: 80, damping: 16 });
  const fy = useSpring(useTransform(my, [-0.5, 0.5], [-18, 18]), { stiffness: 80, damping: 16 });
  const lifestyle = img?.kind === "LIFESTYLE";

  // The product shows first. The ingredients wait until their photos are ready, so none of them pops in halfway.
  useEffect(() => {
    let live = true;
    const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
    const photos = [...(stage.current?.querySelectorAll<HTMLImageElement>("[data-piece] img") ?? [])].map((el) => el.decode().catch(() => {}));
    Promise.all([wait(350), Promise.race([Promise.all(photos), wait(2500)])]).then(() => {
      if (!live) return;
      setBurst(true);
      watch(1500);
    });
    return () => { live = false; };
    // Once per page view; watch() changes when light mode switches on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <div
        ref={stage}
        data-burst={burst ? "" : undefined}
        className="burst-stage relative aspect-square overflow-hidden rounded-[2rem] [perspective:1200px]"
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
            <div aria-hidden className="absolute top-1/2 left-1/2 aspect-square w-[82%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/20 motion-safe:animate-[spin_50s_linear_infinite]">
              <span className="absolute top-1/2 -left-1 size-2 rounded-full bg-gold shadow-[0_0_18px_4px_rgb(212_163_90/.6)]" />
            </div>
            <div aria-hidden className="absolute top-1/2 left-1/2 aspect-square w-[60%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/5" />
            <span aria-hidden className="absolute inset-x-[22%] bottom-[9%] h-8 rounded-[100%] bg-[radial-gradient(closest-side,rgb(0_0_0/.75),transparent)]" />
          </>
        )}

        {!lifestyle && (
          <>
            {fruits.length > 0 && <span aria-hidden className="burst-bloom" style={{ background: `radial-gradient(closest-side, color-mix(in oklab, ${color} 75%, white), transparent)` }} />}
            {fruits.slice(0, SPOTS.length).map((f, k) => {
              const s = SPOTS[k];
              return (
                <motion.div key={`${f}-${k}`} data-piece aria-hidden className="absolute" style={{ left: `${s.x}%`, top: `${s.y}%`, x: fx, y: fy }}>
                  <div className="burst-x" style={{ "--dx": `${50 - s.x}cqw`, "--dy": `${52 - s.y}cqw`, "--r": `${s.r}deg`, "--spin": `${s.x < 50 ? 220 : -220}deg`, "--d": `${k * 70}ms` } as CSSProperties}>
                    <div className="burst-y">
                      <div className="float-y burst-shadow [&>img]:h-auto [&>img]:w-full" style={{ width: `max(${s.s}px, ${s.s * 0.24}cqw)`, "--float-r": "10deg", "--float-t": `${3.6 + k * 0.7}s` } as CSSProperties}>
                        <Fruit kind={f} size={Math.round(s.s * 1.6)} eager />
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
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
