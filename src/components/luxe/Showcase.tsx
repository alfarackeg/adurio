"use client";

import Image from "next/image";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { ArrowIcon } from "@/components/ui/icons";
import { Fruit, type FruitKind } from "./Fruit";
import { useLite } from "./useLite";

export type ShowcaseItem = {
  id: string;
  href: string;
  name: string;
  lineName: string;
  color: string;
  image: { url: string; width: number; height: number };
  fruits: FruitKind[];
};

const ORBIT = [
  { x: 12, y: 20, s: 60, r: -20 }, { x: 88, y: 16, s: 70, r: 18 }, { x: 6, y: 70, s: 44, r: 30 },
  { x: 92, y: 66, s: 54, r: -12 }, { x: 30, y: 92, s: 36, r: 10 }, { x: 70, y: 94, s: 42, r: -30 },
];
const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Interactive flavour stage: pick a flavour from the rail and the whole section re-lights in its colour —
 * a circular colour wash, the bottle swings in, its fruit orbit it, the name writes itself in. Auto-plays while visible.
 */
export function Showcase({ title, subtitle, items, cta, rtl }: { title: string; subtitle: string; items: ShowcaseItem[]; cta: string; rtl: boolean }) {
  const reduce = useReducedMotion();
  const lite = useLite();
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.45 });
  const n = items.length;
  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n]);
  const it = items[i];

  useEffect(() => {
    if (!inView || hold || reduce || n < 2) return;
    const id = setTimeout(() => go(1), 4200);
    return () => clearTimeout(id);
  }, [i, inView, hold, reduce, n, go]);

  // keep the active thumbnail in view
  useEffect(() => {
    const el = rail.current?.querySelector<HTMLElement>(`[data-i="${i}"]`);
    const box = rail.current;
    if (!el || !box) return;
    const left = el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2;
    box.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
  }, [i, reduce]);

  if (!it) return null;
  const letters = Array.from(it.name);
  const wash = `circle at ${rtl ? 35 : 65}% 50%`;

  return (
    <section ref={ref} className="relative isolate overflow-hidden py-24 sm:py-32" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
      <motion.div
        aria-hidden className="absolute inset-0 -z-20"
        animate={{ background: `radial-gradient(70% 80% at ${rtl ? 35 : 65}% 50%, color-mix(in oklab, ${it.color} 42%, #0D0907) 0%, #0D0907 70%)` }}
        transition={{ duration: 1, ease }}
      />
      <AnimatePresence initial={false}>
        <motion.div
          key={`w-${it.id}`}
          aria-hidden className="absolute inset-0 -z-10"
          style={{ background: `radial-gradient(${wash}, color-mix(in oklab, ${it.color} 85%, white), ${it.color} 35%, color-mix(in oklab, ${it.color} 30%, black))` }}
          initial={{ clipPath: `circle(0% at ${rtl ? 35 : 65}% 50%)`, opacity: 0.9 }}
          animate={{ clipPath: `circle(140% at ${rtl ? 35 : 65}% 50%)`, opacity: [0.9, 0.9, 0] }}
          transition={{ duration: 1.3, ease: [0.65, 0, 0.35, 1], opacity: { duration: 1.3, times: [0, 0.4, 1] } }}
        />
      </AnimatePresence>
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-b from-[#0D0907] to-transparent" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-t from-[#0D0907] to-transparent" />

      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">{subtitle}</p>
            <h2 className="mt-3 text-[clamp(2.4rem,5vw,4.5rem)]">{title}</h2>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-display text-2xl text-ink-muted tabular-nums"><span className="text-ink">{String(i + 1).padStart(2, "0")}</span> / {String(n).padStart(2, "0")}</span>
            <button type="button" className="lux-round" onClick={() => go(-1)} aria-label="previous"><ArrowIcon className="size-4 -scale-x-100 rtl:scale-x-100" /></button>
            <button type="button" className="lux-round" onClick={() => go(1)} aria-label="next"><ArrowIcon className="size-4 rtl:-scale-x-100" /></button>
          </div>
        </div>

        <div className="mt-6 grid items-center gap-6 md:mt-0 md:min-h-[36rem] md:grid-cols-2">
          {/* Name */}
          <div className="relative z-10 order-2 text-center md:order-1 md:text-start">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={`t-${it.id}`} exit={{ opacity: 0, x: rtl ? 40 : -40, filter: "blur(10px)", transition: { duration: 0.35 } }}>
                <motion.p initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-sm font-semibold tracking-[0.3em] uppercase rtl:tracking-normal" style={{ color: `color-mix(in oklab, ${it.color} 55%, #F3D9A4)` }}>
                  {it.lineName}
                </motion.p>
                <h3 className="mt-3 font-display text-[clamp(3rem,8vw,7.5rem)] leading-[0.95] font-bold text-ink" aria-label={it.name}>
                  {rtl ? (
                    <motion.span initial={reduce ? false : { opacity: 0, y: 40, filter: "blur(12px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } }} transition={{ duration: 0.8, ease }} className="inline-block">
                      {it.name}
                    </motion.span>
                  ) : (
                    letters.map((ch, k) => (
                      <motion.span
                        key={k} aria-hidden className="inline-block"
                        initial={reduce ? false : { opacity: 0, y: "60%", rotateX: -90 }}
                        animate={{ opacity: 1, y: 0, rotateX: 0 }}
                        transition={{ delay: 0.15 + k * 0.035, duration: 0.7, ease }}
                      >
                        {ch === " " ? " " : ch}
                      </motion.span>
                    ))
                  )}
                </h3>
                <motion.div initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.6 }} className="mt-8">
                  <Link href={it.href} className="lux-btn-ghost">{cta}<ArrowIcon className="size-4 rtl:-scale-x-100" /></Link>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottle */}
          <div className="relative order-1 mx-auto h-[24rem] w-full max-w-[30rem] sm:h-[32rem] md:order-2 md:h-[36rem]">
            <div aria-hidden className="absolute top-1/2 left-1/2 aspect-square w-[85%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
            <motion.div aria-hidden className="absolute top-1/2 left-1/2 aspect-square w-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl" animate={{ backgroundColor: it.color }} transition={{ duration: 0.8 }} style={{ opacity: 0.45 }} />
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div key={`b-${it.id}`} className="absolute inset-0">
                <motion.div
                  className="absolute bottom-[6%] left-1/2 h-[86%] -translate-x-1/2"
                  style={{ aspectRatio: String(it.image.width / it.image.height) }}
                  initial={reduce ? false : { opacity: 0, rotate: rtl ? -35 : 35, x: rtl ? -160 : 160, scale: 0.7, ...(lite ? {} : { filter: "blur(14px)" }) }}
                  animate={lite ? { opacity: 1, rotate: 0, x: 0, scale: 1 } : { opacity: 1, rotate: 0, x: 0, scale: 1, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
                  exit={{ opacity: 0, rotate: rtl ? 30 : -30, x: rtl ? 160 : -160, scale: 0.75, ...(lite ? {} : { filter: "blur(14px)" }), transition: { duration: 0.45, ease: [0.55, 0, 0.75, 0] } }}
                  transition={{ type: "spring", stiffness: 80, damping: 14 }}
                >
                  <motion.div className="relative size-full" animate={reduce ? undefined : { y: [0, -12, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}>
                    <Image src={it.image.url} alt={it.name} fill sizes="(min-width: 768px) 22vw, 50vw" className="object-contain drop-shadow-[0_40px_40px_rgba(0,0,0,0.6)]" />
                  </motion.div>
                </motion.div>
                {it.fruits.map((f, k) => {
                  const o = ORBIT[k % ORBIT.length];
                  return (
                    <motion.div
                      key={k}
                      className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
                      style={{ left: `${o.x}%`, top: `${o.y}%` }}
                      initial={reduce ? false : { scale: 0, opacity: 0, rotate: -180 }}
                      animate={{ scale: 1, opacity: 1, rotate: o.r }}
                      exit={{ scale: 0, opacity: 0, transition: { duration: 0.3 } }}
                      transition={{ delay: 0.25 + k * 0.06, type: "spring", stiffness: 120, damping: 10 }}
                    >
                      <motion.div animate={reduce ? undefined : { y: [0, -10, 0], rotate: [0, 12, 0] }} transition={{ duration: 3.5 + k * 0.6, repeat: Infinity, ease: "easeInOut" }} className="drop-shadow-[0_12px_14px_rgba(0,0,0,0.5)]">
                        <Fruit kind={f} size={o.s} color={it.color} />
                      </motion.div>
                    </motion.div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Rail */}
        <div ref={rail} className="relative mt-10 flex snap-x gap-3 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" data-lenis-prevent>
          {items.map((x, k) => (
            <button
              key={x.id} type="button" data-i={k} onClick={() => setI(k)} aria-pressed={k === i} aria-label={x.name}
              className={`group relative flex w-24 shrink-0 snap-center flex-col items-center gap-2 rounded-2xl p-2 transition-colors sm:w-28 ${k === i ? "bg-white/[0.06]" : "hover:bg-white/[0.04]"}`}
            >
              <span className="relative grid h-24 w-full place-items-center overflow-hidden rounded-xl sm:h-28" style={{ background: `radial-gradient(circle at 50% 70%, color-mix(in oklab, ${x.color} 55%, transparent), transparent 70%)` }}>
                <span className="relative h-[88%] transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-110" style={{ aspectRatio: String(x.image.width / x.image.height) }}>
                  <Image src={x.image.url} alt="" fill sizes="80px" className="object-contain" />
                </span>
              </span>
              <span className={`line-clamp-1 text-xs font-semibold transition-colors ${k === i ? "text-ink" : "text-ink-muted"}`}>{x.name}</span>
              {k === i && <motion.span layoutId="rail-dot" className="absolute -bottom-1 h-0.5 w-10 rounded-full bg-gold" />}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
